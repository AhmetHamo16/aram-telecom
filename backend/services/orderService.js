const mongoose = require('mongoose');
const { createHash } = require('node:crypto');
const { z } = require('zod');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const Setting = require('../models/Setting');
const Shift = require('../models/CashierShift');
const Activity = require('../models/AdminActivityLog');

const fail = (code, status = 400) => { throw Object.assign(new Error(code), { status, code }); };
const hash = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const id = z.string().regex(/^[0-9a-f]{24}$/i).transform(s => s.toLowerCase());
const str = z.string().trim().min(1).max(250);
const money = z.number().finite().min(0).max(1e9).multipleOf(0.01);
const cents = n => Math.round(n * 100);
const lines = z.array(z.strictObject({ product: id, variant: id.nullish(), quantity: z.number().int().min(1).max(99) })).min(1).max(100);
const phone = z.string().trim().regex(/^\+?[\d ()-]+$/).transform(s => s.replace(/\D/g, '')).pipe(z.string().regex(/^\d{7,15}$/));
const web = z.strictObject({ items: lines, shippingAddress: z.strictObject({
  fullName: str, email: z.email(), phone, street: str, city: str, country: str, zipCode: str, state: str.optional()
}), couponCode: str.optional(), paymentMethod: z.literal('cod').optional(), preferredLanguage: z.enum(['ar','en','tr']).optional() });
const pos = z.strictObject({ items: lines, customer: z.strictObject({ fullName: z.string().max(250).optional(),
  phone: z.string().max(30).optional() }).optional(), notes: z.string().max(1000).optional(),
  discount: z.strictObject({ type: z.enum(['fixed','percentage']), value: money, reason: str }).optional(),
  payment: z.strictObject({ method: z.enum(['cash','card','mixed','split']), cashAmount: money.optional(), cardAmount: money.optional() }) });

async function atomic(work) {
  const hello = await mongoose.connection.db.admin().command({ hello: 1 });
  if (hello.setName || hello.msg === 'isdbgrid') {
    return mongoose.connection.transaction(session => work(session, () => {}));
  }
  const undo = [];
  try { return await work(null, fn => undo.push(fn)); }
  catch (error) {
    const failures = [];
    for (const fn of undo.reverse()) { try { await fn(); } catch (e) { failures.push(e); } }
    if (failures.length) fail('ROLLBACK_REQUIRES_REVIEW', 503);
    throw error;
  }
}

function inventory(line, direction) {
  const amount = direction * line.quantity;
  const query = { _id: line.product };
  if (direction < 0) Object.assign(query, { isPublished: true, isActive: true });
  if (line.variant) {
    query.variants = { $elemMatch: { _id: line.variant, ...(direction < 0 && { stock: { $gte: line.quantity } }) } };
    return Product.updateOne(query, { $inc: { 'variants.$.stock': amount, 'stockControl.totalStock': amount } });
  }
  if (direction < 0) Object.assign(query, { stock: { $gte: line.quantity }, 'variants.0': { $exists: false } });
  return Product.updateOne(query, { $inc: { stock: amount } });
}

async function create(channel, raw, actor, key) {
  const online = channel === 'web';
  if (!online && !['cashier','admin'].includes(actor?.role)) fail('FORBIDDEN', actor ? 403 : 401);
  if (online && [raw?.paymentMethod,raw?.payment?.method].some(m => m !== undefined && m !== 'cod')) fail('PAYMENT_METHOD_NOT_ALLOWED');
  if (raw && (['total','subtotal','shippingCost','totalPrice'].some(k => k in raw) ||
      Array.isArray(raw.items) && raw.items.some(i => i && ('price' in Object(i) || 'unitPrice' in Object(i))))) fail('PRICE_CHANGED', 409);
  const parsed = (online ? web : pos).safeParse(raw);
  if (!parsed.success) fail(!online && raw?.discount && !raw.discount.reason?.trim() ? 'DISCOUNT_REASON_REQUIRED' : 'INVALID_ORDER');
  if (!z.uuid().safeParse(key).success) fail('IDEMPOTENCY_KEY_REQUIRED');
  const data = parsed.data, grouped = new Map();
  for (const line of data.items) {
    const k = line.product + ':' + (line.variant || '');
    const quantity = (grouped.get(k)?.quantity || 0) + line.quantity;
    if (quantity > 99) fail('INVALID_QUANTITY');
    grouped.set(k, { ...line, quantity });
  }
  const _id = new mongoose.Types.ObjectId(hash([channel,String(actor?._id || 'guest'),key]).slice(0,24));
  const requestHash = hash(data);
  const replay = async () => {
    const existing = await Order.findById(_id).select('+requestHash');
    if (!existing) return null;
    if (existing.requestHash !== requestHash) fail('IDEMPOTENCY_CONFLICT',409);
    existing.requestHash = undefined;
    return { order: existing, replay: true };
  };
  const prior = await replay();
  if (prior) return prior;
  try { return await atomic(async (session, undo) => {
    const opts = { session };
    // Claim before stock or coupon writes, including on standalone MongoDB.
    const claims = mongoose.connection.db.collection('orderClaims');
    await claims.insertOne({ _id, createdAt: new Date() }, opts);
    undo(() => claims.deleteOne({ _id }));
    const settings = await Setting.findOne().session(session) || new Setting();
    const order = new Order({ _id, requestHash, user: online ? actor?._id : null,
      salesChannel: online ? 'online' : 'pos', preferredLanguage: data.preferredLanguage, notes: data.notes });
    if (!online) {
      const shift = await Shift.findOneAndUpdate({ cashier: actor._id, status: 'open' }, { $inc: { __v: 1,pendingWrites:1 } }, opts);
      if (!shift) fail('OPEN_SHIFT_REQUIRED',409);
      order.shift = shift._id; order.createdBy = actor._id;
      undo(()=>Shift.updateOne({_id:shift._id},{$inc:{pendingWrites:-1,__v:1}}));
    }
    let subtotal = 0;
    for (const line of grouped.values()) {
      const p = await Product.findById(line.product).session(session);
      if (!p?.isPublished || !p.isActive || (online && p.storeOnly)) fail('PRODUCT_UNAVAILABLE',409);
      const v = line.variant ? p.variants.id(line.variant) : null;
      if ((p.variants.length || line.variant) && !v) fail('VARIANT_UNAVAILABLE',409);
      // A sale price of 0 or above the normal price means "no discount", never a free item.
      const base = p.salePrice > 0 && p.salePrice < p.price ? p.salePrice : p.price;
      const unit = cents(v?.salePrice > 0 ? v.salePrice : base);
      if (!Number.isSafeInteger(unit) || unit < 0) fail('INVALID_CATALOG_PRICE',409);
      subtotal += unit * line.quantity;
      if (!(await inventory(line,-1).session(session)).modifiedCount) fail('OUT_OF_STOCK',409);
      undo(() => inventory(line,1));
      order.items.push({ ...line, price: unit/100, name: p.name[data.preferredLanguage || 'en'] || p.name.en,
        image: v?.image || p.images[0]?.url, color: v?.color, size: v?.size, costPrice: p.costPrice });
    }
    const shipping = online && subtotal < cents(settings.freeShippingThreshold) ? cents(settings.shippingCost) : 0;
    let discount = 0;
    if (data.couponCode) {
      const coupon = await Coupon.findOne({ code: data.couponCode.toUpperCase(), isActive:true }).session(session);
      if (!coupon || subtotal < cents(coupon.minPurchaseAmount)) fail('COUPON_INVALID');
      if (coupon.expiryDate <= new Date()) fail('COUPON_EXPIRED');
      const userId = actor?._id || new mongoose.Types.ObjectId(hash(data.shippingAddress.phone).slice(0,24));
      const entry = coupon.redeemedBy.find(r => r.user?.equals(userId));
      if (coupon.usedCount >= coupon.maxUses || (entry?.count || 0) >= coupon.maxUsesPerUser) fail('COUPON_LIMIT_REACHED',409);
      const inc = {usedCount:1};
      const query = { _id: coupon._id, usedCount: coupon.usedCount, updatedAt: coupon.updatedAt };
      const update = { $inc: inc };
      if (entry) { query['redeemedBy.user'] = userId; inc['redeemedBy.$.count'] = 1; }
      else update.$push = { redeemedBy: { user:userId,count:1 } };
      if (!(await Coupon.updateOne(query,update,opts)).modifiedCount) fail('COUPON_CONFLICT',409);
      undo(() => Coupon.updateOne({ _id:coupon._id,'redeemedBy.user':userId },{$inc:{usedCount:-1,'redeemedBy.$.count':-1}}));
      discount = coupon.discountType === 'free_shipping' ? shipping : Math.min(subtotal,
        coupon.discountType === 'fixed' ? cents(coupon.discountValue) : Math.round(subtotal*coupon.discountValue/100));
      order.coupon = {code:coupon.code,discount:discount/100};
    }
    if (data.discount) {
      const d = data.discount;
      discount = d.type === 'fixed' ? cents(d.value) : Math.round(subtotal*d.value/100);
      if (discount > subtotal || (actor.role !== 'admin' && discount > Math.floor(subtotal*settings.cashierDiscountCap/100))) fail('DISCOUNT_LIMIT');
      order.cashierDiscount = {...d,cashier:actor._id};
      const [log] = await Activity.create([{ admin:actor._id,action:'POS_DISCOUNT',resource:String(_id),details:JSON.stringify(d) }],opts);
      undo(() => Activity.deleteOne({_id:log._id}));
    }
    const total = subtotal + shipping - discount;
    const method = online ? 'cod' : data.payment.method === 'split' ? 'mixed' : data.payment.method;
    const cash = method === 'mixed' ? cents(data.payment.cashAmount || 0) : method === 'cash' ? total : 0;
    const card = method === 'mixed' ? cents(data.payment.cardAmount || 0) : method === 'card' ? total : 0;
    if (method === 'mixed' && (!cash || !card || cash+card !== total)) fail('SPLIT_TOTAL_MISMATCH');
    if (online && settings.codMaximum && total > cents(settings.codMaximum)) fail('COD_AMOUNT_LIMIT');
    if (online && settings.codDailyLimit) {
      const slots = mongoose.connection.db.collection('codSlots');
      const prefix = hash([new Date().toISOString().slice(0,10),data.shippingAddress.phone]);
      const occupied = await slots.find({_id:{$gte:prefix+':',$lt:prefix+';'}},opts).project({_id:1}).toArray();
      const keys = new Set(occupied.map(s=>s._id));
      let slot=0; while(keys.has(prefix+':'+slot)) slot++;
      if(slot>=settings.codDailyLimit) fail('COD_DAILY_LIMIT',409);
      await slots.insertOne({_id:prefix+':'+slot,order:_id},opts);
      undo(()=>slots.deleteOne({order:_id}));
    }
    Object.assign(order,{subtotal:subtotal/100,shippingCost:shipping/100,discountAmount:discount/100,total:total/100,
      status:online?'pending':'delivered',payment:{method,status:online?'pending':'paid',cashAmount:cash/100,cardAmount:card/100},
      shippingAddress:online?data.shippingAddress:{...data.customer,street:'In-store pickup',city:'Store',zipCode:'00000',country:'TR'}});
    await order.save(opts);
    undo(()=>Order.deleteOne({_id,requestHash}));
    if(order.shift) await Shift.updateOne({_id:order.shift},{$inc:{pendingWrites:-1,__v:1}},opts);
    order.requestHash = undefined;
    return { order,replay:false };
  }); } catch(error) {
    if(error.code===11000) {const result=await replay();if(result)return result;fail('ORDER_CONFLICT',409);}
    throw error;
  }
}

async function transition(id, mode, body, actor) {
  return atomic(async (session, undo) => {
    const order = await Order.findById(id).session(session);
    if (!order) fail('ORDER_NOT_FOUND',404);
    if(order.salesChannel==='pos' && actor.role==='cashier' && !order.createdBy?.equals(actor._id)) fail('FORBIDDEN',403);
    if (mode==='void' && (order.salesChannel!=='pos' || actor.role!=='admin' && !order.createdBy?.equals(actor._id))) fail('FORBIDDEN',403);
    if (mode==='cancel' && actor.role!=='admin' && !order.user?.equals(actor._id)) fail('FORBIDDEN',403);
    if (mode==='prepare' && order.salesChannel==='pos') fail('INVALID_TRANSITION',409);
    const next = ({void:'cancelled',cancel:'cancelled',prepare:'confirmed'})[mode] || body.status || order.status;
    const allowed = { pending:['confirmed','cancelled'],pending_payment:['confirmed','cancelled'],
      confirmed:['shipped','cancelled'],processing:['shipped','cancelled'],out_for_delivery:['delivered','returned'],
      shipped:['delivered','returned'],delivered:order.salesChannel==='pos'?['cancelled','returned']:['returned'] };
    if(next!==order.status && !allowed[order.status]?.includes(next)) fail('INVALID_TRANSITION',409);
    const set={status:next};
    if(body.trackingNumber && mode==='admin') set.trackingNumber=String(body.trackingNumber).slice(0,120);
    const restore=next!==order.status && ['cancelled','returned'].includes(next);
    if(restore && order.payment.status==='paid') set['payment.status']='refunded';
    if(next==='delivered' && order.payment.method==='cod') set['payment.status']='paid';
    const result=await Order.findOneAndUpdate({_id:id,status:order.status},{$set:set},{session,returnDocument:'after'});
    if(!result) fail('ORDER_CONFLICT',409);
    undo(()=>Order.updateOne({_id:id,status:next},{$set:{status:order.status,'payment.status':order.payment.status,trackingNumber:order.trackingNumber || ''}}));
    if(restore) for(const line of order.items){
      // A product (or colour/storage option) deleted since the order has no stock left to return to.
      if(!(await inventory(line,1).session(session)).modifiedCount) continue;
      undo(()=>inventory(line,-1));
    }
    if(restore && order.shift) {
      // Serialize with shift close. During an open shift the report reads live orders.
      const shift = await Shift.findByIdAndUpdate(order.shift,{$inc:{__v:1}},{session});
      if(shift?.status==='closed'){
        const cash=order.payment.cashAmount, card=order.payment.cardAmount;
        const inc={refunds:order.total,expectedCash:-cash,expectedCard:-card,expectedTotal:-order.total,
          varianceCash:cash,varianceCard:card,varianceTotal:order.total,discountTotal:-order.discountAmount,
          invoicesCount:-1,piecesCount:-order.items.reduce((sum,i)=>sum+i.quantity,0),
          estimatedProfit:-order.total+order.items.reduce((sum,i)=>sum+i.costPrice*i.quantity,0)};
        await Shift.updateOne({_id:shift._id},{$inc:inc},{session});
        undo(()=>Shift.updateOne({_id:shift._id},{$inc:Object.fromEntries(Object.entries(inc).map(([k,v])=>[k,-v]))}));
      }
    }
    if(next!=='pending') await mongoose.connection.db.collection('codSlots').deleteOne({order:order._id},{session});
    result.$locals.previousStatus = order.status;
    return result;
  });
}
module.exports = { create, transition };
