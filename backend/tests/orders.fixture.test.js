// Fixture suite: no dotenv, external URI, real accounts, mail or payment providers.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const mongoose = require('mongoose');
const { MongoMemoryReplSet,MongoMemoryServer } = require('mongodb-memory-server');
const http = require('supertest');
const express = require('express');
const svc = require('../services/orderService');
const Product = require('../models/Product'), Order = require('../models/Order');
const Coupon = require('../models/Coupon'), Shift = require('../models/CashierShift');
const Analytics = require('../models/Analytics'), User = require('../models/User');
const Log = require('../models/AdminActivityLog'), Setting=require('../models/Setting');
const oid = () => new mongoose.Types.ObjectId();

for (const transactional of [true,false]) test('isolated '+(transactional?'replica set':'standalone'),async t=>{
  const db=transactional?await MongoMemoryReplSet.create({replSet:{count:1}}):await MongoMemoryServer.create();
  try {
    await mongoose.connect(db.getUri('fixtures'));
    await Promise.all(Object.values(mongoose.models).map(m=>m.init()));
    const app=express();app.use(express.json());
    app.use('/analytics',require('../routes/analyticsRoutes'));
    app.use('/orders',require('../routes/order.routes'));
    const cashier={_id:oid(),role:'cashier'},admin={_id:oid(),role:'admin'};
    const make=(extra={})=>Product.create({name:{en:'Fixture'},description:{en:'Fixture'},category:oid(),price:10,
      sku:randomUUID(),slug:randomUUID(),stock:40,...extra});
    const p=await make(), item={product:String(p._id),quantity:1};
    const base={items:[item],shippingAddress:{fullName:'Fixture Buyer',email:'buyer@example.invalid',phone:'+15555551000',
      street:'Fixture Street',city:'Fixture',country:'TR',zipCode:'00000'}};
    const web=(patch={},key=randomUUID())=>svc.create('web',{...base,...patch},null,key);
    const pos=(patch={},user=cashier)=>svc.create('pos',{items:[item],payment:{method:'cash'},...patch},user,randomUUID());
    const reject=(promise,code)=>assert.rejects(promise,e=>e.code===code);
    await t.test('price, total, non-COD, quantities, address, variant, inactive',async()=>{
      await reject(web({total:1}),'PRICE_CHANGED');await reject(web({items:[{...item,price:1}]}),'PRICE_CHANGED');
      await reject(web({paymentMethod:'iban'}),'PAYMENT_METHOD_NOT_ALLOWED');
      for(const q of [0,-1,1.5])await reject(web({items:[{...item,quantity:q}]}),'INVALID_ORDER');
      await reject(web({shippingAddress:{...base.shippingAddress,phone:'x'}}),'INVALID_ORDER');
      for(const [extra,code] of [[{isActive:false},'PRODUCT_UNAVAILABLE'],[{stock:0},'OUT_OF_STOCK'],
        [{variants:[{size:'S',color:'Blue',stock:1,sku:'v'}]},'VARIANT_UNAVAILABLE']]){
        const pr=await make(extra);await reject(web({items:[{product:String(pr._id),quantity:1}]}),code);
      }
    });
    await t.test('last unit; rejected basket rolls back earlier lines',async()=>{
      const one=await make({stock:1}),line={quantity:1,product:String(one._id)};
      const both=await Promise.allSettled([web({items:[line]}),web({items:[line]})]);
      assert.equal(both.filter(x=>x.status==='fulfilled').length,1);
      assert.equal(both.find(x=>x.status==='rejected').reason.code,'OUT_OF_STOCK');
      await reject(web({items:[item,line]}),'OUT_OF_STOCK');
      assert.equal((await Product.findById(p._id)).stock,40);
    });
    await t.test('concurrent identical submit commits once and can be replayed',async()=>{
      const pr=await make({stock:2}),key=randomUUID(),patch={items:[{product:pr.id,quantity:1}]};
      const results=await Promise.allSettled([web(patch,key),web(patch,key)]);
      assert.ok(results.some(r=>r.status==='fulfilled'));
      for(const r of results)if(r.status==='rejected')assert.equal(r.reason.code,'ORDER_CONFLICT');
      assert.equal((await web(patch,key)).replay,true);
      assert.equal(await Order.countDocuments({'items.product':pr._id}),1);
      assert.equal((await Product.findById(pr._id)).stock,1);
    });
    await t.test('coupon expiry and usage, merged lines, replay, cancel once',async()=>{
      const c=await Coupon.create({code:'FIX',discountType:'fixed',discountValue:1,maxUses:1,expiryDate:new Date(0)});
      await reject(web({couponCode:'FIX'}),'COUPON_EXPIRED');c.expiryDate=new Date(Date.now()+86400000);await c.save();
      const patch={couponCode:'FIX',items:[item,item]},key=randomUUID();
      const {order}=await web(patch,key);assert.equal(order.items.length,1);assert.equal(order.total,44);
      assert.equal((await web(patch,key)).replay,true);
      await reject(web({couponCode:'FIX'}),'COUPON_LIMIT_REACHED');
      for(let i=0;i<2;i++)await svc.transition(order.id,'cancel',{},admin);
      assert.equal((await Product.findById(p._id)).stock,40);
    });
    await t.test('POS authorization, open shift, split, discounts, audit and shift reconciliation',async()=>{
      assert.equal((await http(app).post('/orders/pos').send({})).status,401);
      process.env.JWT_SECRET=randomUUID();const customer=oid();
      await User.collection.insertOne({_id:customer,role:'customer'});
      const token=require('jsonwebtoken').sign({id:customer},process.env.JWT_SECRET);
      assert.equal((await http(app).post('/orders/pos').set('Authorization','Bearer '+token).send({})).status,403);
      await reject(pos(),'OPEN_SHIFT_REQUIRED');
      const shift=await Shift.create({cashier:cashier._id});await Shift.create({cashier:admin._id});
      await reject(pos({payment:{method:'mixed',cashAmount:2,cardAmount:7.99}}),'SPLIT_TOTAL_MISMATCH');
      const d={type:'percentage',value:15,reason:'Fixture discount'};
      await reject(pos({discount:d}),'DISCOUNT_LIMIT');
      await reject(pos({discount:{...d,reason:''}}),'DISCOUNT_REASON_REQUIRED');
      assert.equal((await pos({discount:d},admin)).order.total,8.5);
      await pos();await pos({payment:{method:'card'}});
      const {order}=await pos({payment:{method:'split',cashAmount:3,cardAmount:6},discount:{...d,value:10}});
      assert.equal(await Log.countDocuments({admin:cashier._id}),1);
      await User.collection.insertOne({...cashier,email:'cashier@example.invalid'});
      const cashierToken=require('jsonwebtoken').sign({id:cashier._id},process.env.JWT_SECRET);
      const report=async()=> (await http(app).get('/orders/pos/shift/current').set('Authorization','Bearer '+cashierToken)).body.data;
      let r=await report();assert.equal(r.expectedCash,13);assert.equal(r.expectedCard,16);assert.equal(r.discountTotal,1);
      assert.equal(await Order.countDocuments({shift:shift._id}),3);
      await svc.transition(order.id,'void',{},cashier);
      r=await report();assert.equal(r.refunds,9);assert.equal(r.expectedCash,10);assert.equal(r.expectedCard,10);
      const close=await http(app).post('/orders/pos/shift/close').set('Authorization','Bearer '+cashierToken).send({});
      assert.equal(close.status,200);assert.equal(close.body.data.expectedTotal,20);assert.equal(close.body.data.refunds,9);
      const paid=await Order.findOne({shift:shift._id,'payment.method':'card'});
      await svc.transition(paid.id,'void',{},cashier);
      const adjusted=await Shift.findById(shift._id);
      assert.equal(adjusted.refunds,19);assert.equal(adjusted.expectedCard,0);assert.equal(adjusted.expectedTotal,10);
    });
    await t.test('COD limits and returned stock',async()=>{
      const s=await Setting.create({codMaximum:20,codDailyLimit:1});
      await reject(web(),'COD_AMOUNT_LIMIT');s.codMaximum=50;await s.save();
      const {order}=await web();await reject(web(),'COD_DAILY_LIMIT');
      for(const status of ['confirmed','shipped','delivered','returned'])await svc.transition(order.id,'admin',{status},admin);
      assert.equal((await web()).order.payment.method,'cod');
    });
    await t.test('20 parallel first visits and 20 repeats',async()=>{
      for(let round=0;round<2;round++){
        const rs=await Promise.all(Array.from({length:20},(_,i)=>http(app).post('/analytics/visit').send({visitorId:'v'+i})));
        assert.ok(rs.every(r=>r.status===200));assert.equal(rs.filter(r=>r.body.counted).length,round?0:20);
      }
      assert.equal(await Analytics.countDocuments(),1);assert.equal((await Analytics.findOne()).visits,20);
    });
  } finally {await mongoose.disconnect();await db.stop();}
});
