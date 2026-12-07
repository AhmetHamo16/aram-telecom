const Order = require('../models/Order');
const Product = require('../models/Product');
const Setting = require('../models/Setting');
const User = require('../models/User');
const Coupon = require('../models/Coupon');
const CashierShift = require('../models/CashierShift');
const Analytics = require('../models/Analytics');
const mongoose = require('mongoose');
const sendEmail = require('../utils/sendEmail');

const BRAND_NAME = 'ARAM';

const getStorefrontBaseUrl = () => {
  const explicitClientUrl = String(process.env.SITE_URL || process.env.CLIENT_URL || '').trim();
  if (explicitClientUrl) return explicitClientUrl.replace(/\/$/, '');

  const firstClientUrl = String(process.env.CLIENT_URLS || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)[0];

  return (firstClientUrl || 'http://localhost:5173').replace(/\/$/, '');
};

const getPublicOrderTrackingUrl = (orderId) => `${getStorefrontBaseUrl()}/order-confirmation/${orderId}`;

const getOrderCustomerEmail = (order) => (
  order?.shippingAddress?.email?.trim()
  || order?.user?.email?.trim()
  || ''
);

const getOrderCustomerName = (order) => (
  order?.shippingAddress?.fullName?.trim()
  || order?.user?.name?.trim()
  || ''
);

const getOrderPreferredLanguage = (order) => {
  const language = String(order?.preferredLanguage || '').trim().toLowerCase();
  return ['ar', 'tr', 'en'].includes(language) ? language : 'en';
};

// Customer-facing status emails. Statuses without an entry send no email.
const STATUS_EMAILS = {
  ar: {
    pending: {
      subject: `استلمنا طلبك من ${BRAND_NAME}`,
      title: 'تم استلام طلبك',
      message: `شكراً لتسوقك من ${BRAND_NAME}. استلمنا طلبك بنجاح، وسيتواصل معك فريقنا لتأكيده قبل الشحن. الدفع يتم نقداً عند الاستلام.`,
      cta: 'متابعة حالة الطلب',
    },
    confirmed: {
      subject: `تم تأكيد طلبك من ${BRAND_NAME}`,
      title: 'تم تأكيد طلبك',
      message: 'تم تأكيد طلبك وبدأنا بتجهيزه. نفحص كل جهاز ونغلّفه بعناية قبل تسليمه لشركة الشحن.',
      cta: 'متابعة حالة الطلب',
    },
    shipped: {
      subject: `طلبك من ${BRAND_NAME} في الطريق إليك`,
      title: 'تم شحن طلبك',
      message: 'سلّمنا طلبك لشركة الشحن وهو الآن في الطريق إليك. جهّز المبلغ للدفع عند الاستلام.',
      cta: 'تتبع الطلب',
    },
    delivered: {
      subject: `تم تسليم طلبك من ${BRAND_NAME}`,
      title: 'تم تسليم طلبك',
      message: `تم تسليم طلبك. إذا كان لديك أي سؤال عن الجهاز فراسلنا على واتساب.`,
      cta: 'عرض تفاصيل الطلب',
    },
    cancelled: {
      subject: `تم إلغاء طلبك من ${BRAND_NAME}`,
      title: 'تم إلغاء الطلب',
      message: 'تم إلغاء طلبك. إذا كان ذلك عن طريق الخطأ أو لديك أي سؤال، تواصل معنا وسنساعدك فوراً.',
      cta: 'عرض تفاصيل الطلب',
    },
  },
  tr: {
    pending: {
      subject: `${BRAND_NAME} siparişiniz alındı`,
      title: 'Siparişiniz alındı',
      message: `${BRAND_NAME}'ı tercih ettiğiniz için teşekkür ederiz. Siparişiniz bize ulaştı; kargoya vermeden önce ekibimiz onay için sizinle iletişime geçecek. Ödeme kapıda nakit olarak alınır.`,
      cta: 'Sipariş durumunu görüntüle',
    },
    confirmed: {
      subject: `${BRAND_NAME} siparişiniz onaylandı`,
      title: 'Siparişiniz onaylandı',
      message: 'Siparişiniz onaylandı ve hazırlanmaya başlandı. Her cihazı kargoya vermeden önce kontrol edip özenle paketliyoruz.',
      cta: 'Siparişinizi takip edin',
    },
    shipped: {
      subject: `${BRAND_NAME} siparişiniz kargoya verildi`,
      title: 'Siparişiniz yolda',
      message: 'Siparişiniz kargo firmasına teslim edildi ve size doğru yola çıktı. Kapıda ödeme için tutarı hazır bulundurmayı unutmayın.',
      cta: 'Siparişinizi takip edin',
    },
    delivered: {
      subject: `${BRAND_NAME} siparişiniz teslim edildi`,
      title: 'Siparişiniz teslim edildi',
      message: `Siparişiniz teslim edildi. Cihazla ilgili bir sorunuz olursa WhatsApp'tan yazabilirsiniz.`,
      cta: 'Sipariş detaylarını görüntüle',
    },
    cancelled: {
      subject: `${BRAND_NAME} siparişiniz iptal edildi`,
      title: 'Sipariş iptal edildi',
      message: 'Siparişiniz iptal edildi. Bu bir hataysa veya sorunuz varsa bizimle iletişime geçin, hemen yardımcı olalım.',
      cta: 'Sipariş detaylarını görüntüle',
    },
  },
  en: {
    pending: {
      subject: `We received your ${BRAND_NAME} order`,
      title: 'Your order has been received',
      message: `Thank you for shopping with ${BRAND_NAME}. We received your order and our team will contact you to confirm it before shipping. Payment is cash on delivery.`,
      cta: 'View order status',
    },
    confirmed: {
      subject: `Your ${BRAND_NAME} order is confirmed`,
      title: 'Your order is confirmed',
      message: 'Your order has been confirmed and is being prepared. We check every device and pack it carefully before handing it to the courier.',
      cta: 'Track your order',
    },
    shipped: {
      subject: `Your ${BRAND_NAME} order is on its way`,
      title: 'Your order has shipped',
      message: 'Your order has been handed to the courier and is on its way to you. Please have the amount ready for cash on delivery.',
      cta: 'Track your order',
    },
    delivered: {
      subject: `Your ${BRAND_NAME} order has been delivered`,
      title: 'Your order has been delivered',
      message: `Your order has been delivered. If you have any question about the device, message us on WhatsApp.`,
      cta: 'View order details',
    },
    cancelled: {
      subject: `Your ${BRAND_NAME} order was cancelled`,
      title: 'Order cancelled',
      message: 'Your order has been cancelled. If this was a mistake or you have any questions, contact us and we will help right away.',
      cta: 'View order details',
    },
  },
};

const GREETINGS = { ar: 'مرحباً', tr: 'Merhaba', en: 'Hello' };

const getStatusEmailContent = (status, order) => {
  const language = getOrderPreferredLanguage(order);
  const key = status === 'out_for_delivery' ? 'shipped' : status === 'pending_payment' ? 'pending' : status;
  const template = STATUS_EMAILS[language][key];
  if (!template) return null;

  return {
    ...template,
    greeting: GREETINGS[language],
    trackingNumber: ['shipped', 'delivered'].includes(key) ? order?.trackingNumber || '' : '',
    trackUrl: getPublicOrderTrackingUrl(order?._id),
  };
};

const notifyCustomerAboutOrderStatus = async (order, status) => {
  if (order?.salesChannel === 'pos') return;

  const customerEmail = getOrderCustomerEmail(order);
  if (!customerEmail) return;

  const statusEmail = getStatusEmailContent(status, order);
  if (!statusEmail) return;

  try {
    const emailSent = await sendEmail({
      to: customerEmail,
      subject: statusEmail.subject,
      type: 'orderStatusUpdate',
      data: {
        orderId: order.invoiceNumber || order._id,
        customerName: getOrderCustomerName(order),
        greeting: statusEmail.greeting,
        title: statusEmail.title,
        message: statusEmail.message,
        trackingNumber: statusEmail.trackingNumber,
        trackUrl: statusEmail.trackUrl,
        cta: statusEmail.cta,
        language: getOrderPreferredLanguage(order)
      }
    });

    if (!emailSent) {
      console.warn('Customer status email was not sent.', { orderId: order?._id, status });
    }
  } catch (error) {
    console.error('Customer status notification failed:', error.message);
  }
};

const restoreOrderStock = async (items) => {
  for (const item of items) {
    if (item.variant) {
      await Product.updateOne(
        { _id: item.product, 'variants._id': item.variant },
        { $inc: { 'variants.$.stock': Number(item.quantity || 0), 'stockControl.totalStock': Number(item.quantity || 0) } }
      );
    } else {
      await Product.updateOne(
        { _id: item.product },
        { $inc: { stock: Number(item.quantity || 0) } }
      );
    }
  }
};

const calculatePosMetrics = (orders = []) => {
  const metrics = {
    totalSales: 0,
    expectedCash: 0,
    expectedCard: 0,
    invoicesCount: orders.length,
    piecesCount: 0,
    discountTotal: 0,
    estimatedProfit: 0
  };

  for (const order of orders) {
      const total = Number(order.total || 0);
      const discount = Number(order.discountAmount || 0);
      const method = String(order.payment?.method || '').toLowerCase();
      const cashAmount = Number(order.payment?.cashAmount || 0);
      const cardAmount = Number(order.payment?.cardAmount || 0);

    metrics.totalSales += total;
    metrics.discountTotal += discount;
    metrics.piecesCount += (order.items || []).reduce((sum, item) => sum + Number(item.quantity || 0), 0);

    const orderCost = (order.items || []).reduce(
      (costSum, item) => costSum + (Number(item.costPrice || 0) * Number(item.quantity || 0)),
      0
    );
    metrics.estimatedProfit += total - orderCost;

      if (method === 'cash') {
        metrics.expectedCash += cashAmount || total;
      } else if (method === 'card') {
        metrics.expectedCard += cardAmount || total;
      } else if (method === 'mixed') {
        metrics.expectedCash += cashAmount;
        metrics.expectedCard += cardAmount;
      }
    }

  return metrics;
};

const buildShiftSummary = async (cashierId, openedAt, shiftId) => {
  const orders = await Order.find({ salesChannel:'pos', createdBy:cashierId,
    $or:[{shift:shiftId},{shift:null,createdAt:{$gte:openedAt}}] }).lean();
  const refunds = orders.filter(o => ['cancelled','returned'].includes(o.status));
  return {...calculatePosMetrics(orders.filter(o => !refunds.includes(o))),
    refunds:refunds.reduce((sum,o)=>sum+o.total,0)};
};

const orders = require('../services/orderService');
const respondError = (res,error) => res.status(error.status || 500).json({
  success:false, code:error.status ? error.code : 'ORDER_FAILED', message:error.status ? error.code : 'Order operation failed'
});
const submit = channel => async (req,res) => {
  try {
    const {order,replay} = await orders.create(channel,req.body,req.user,req.get('Idempotency-Key'));
    if(channel==='web' && !replay) setImmediate(()=>notifyCustomerAboutOrderStatus(order,order.status).catch(()=>{}));
    return res.status(replay?200:201).json({success:true,order,data:order});
  } catch(error){return respondError(res,error);}
};
exports.createOrder = submit('web');
exports.createPosOrder = submit('pos');
// @desc    Get POS summary for cashier/admin
// @route   GET /api/orders/pos/summary
// @access  Private/Admin/Cashier
exports.getPosSummary = async (req, res) => {
  try {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const baseFilter = { salesChannel: 'pos', status: { $ne: 'cancelled' } };
    if (req.user?.role === 'cashier') {
      baseFilter.createdBy = req.user._id;
    }

    const [todayOrders, monthOrders, recentSales, topProductsRaw, lowProductsRaw] = await Promise.all([
      Order.find({ ...baseFilter, createdAt: { $gte: todayStart } }).sort({ createdAt: -1 }).lean(),
      Order.find({ ...baseFilter, createdAt: { $gte: monthStart } }).sort({ createdAt: -1 }).lean(),
      Order.find(baseFilter).sort({ createdAt: -1 }).limit(8).lean(),
      Order.aggregate([
        { $match: baseFilter },
        { $unwind: '$items' },
        {
          $group: {
            _id: '$items.product',
            name: { $first: '$items.name' },
            quantitySold: { $sum: '$items.quantity' },
            revenue: { $sum: { $multiply: ['$items.quantity', '$items.price'] } }
          }
        },
        { $sort: { quantitySold: -1 } },
        { $limit: 5 }
      ]),
      Product.find({ isActive: true }).select('name sku stock variants.stock').lean()
    ]);
    // Real stock: products with colour/storage options keep it on each option.
    const realStock = (product) => (product.variants?.length
      ? product.variants.reduce((sum, v) => sum + (Number(v.stock) || 0), 0)
      : Number(product.stock) || 0);
    const lowProductsList = lowProductsRaw
      .map((product) => ({ _id: product._id, name: product.name, sku: product.sku, stock: realStock(product) }))
      .filter((product) => product.stock <= 5)
      .sort((a, b) => a.stock - b.stock)
      .slice(0, 5);

    const salesByDayMap = monthOrders.reduce((acc, order) => {
      const day = new Date(order.createdAt).toISOString().slice(0, 10);
      if (!acc[day]) {
        acc[day] = { date: day, total: 0, invoices: 0 };
      }
      acc[day].total += Number(order.total || 0);
      acc[day].invoices += 1;
      return acc;
    }, {});

    const recentSalesFormatted = recentSales.map((order) => ({
      _id: order._id,
      invoiceNumber: order.invoiceNumber,
      total: order.total,
      paymentMethod: order.payment?.method,
      createdAt: order.createdAt,
      customerName: order.shippingAddress?.fullName || '',
      itemsCount: Array.isArray(order.items) ? order.items.reduce((sum, item) => sum + Number(item.quantity || 0), 0) : 0
    }));

    const totalToday = todayOrders.reduce((sum, order) => sum + Number(order.total || 0), 0);
    const totalMonth = monthOrders.reduce((sum, order) => sum + Number(order.total || 0), 0);
    const totalDiscountToday = todayOrders.reduce((sum, order) => sum + Number(order.discountAmount || 0), 0);
      const cashSalesToday = todayOrders.reduce((sum, order) => {
        const method = String(order.payment?.method || '').toLowerCase();
        if (method === 'cash') return sum + Number(order.payment?.cashAmount || order.total || 0);
        if (method === 'mixed') return sum + Number(order.payment?.cashAmount || 0);
        return sum;
      }, 0);
      const cardSalesToday = todayOrders.reduce((sum, order) => {
        const method = String(order.payment?.method || '').toLowerCase();
        if (method === 'card') return sum + Number(order.payment?.cardAmount || order.total || 0);
        if (method === 'mixed') return sum + Number(order.payment?.cardAmount || 0);
        return sum;
      }, 0);
    const mixedSalesToday = todayOrders
      .filter((order) => String(order.payment?.method || '').toLowerCase() === 'mixed')
      .reduce((sum, order) => sum + Number(order.total || 0), 0);
    const totalProfitToday = todayOrders.reduce((sum, order) => {
      const orderCost = (order.items || []).reduce((costSum, item) => costSum + (Number(item.costPrice || 0) * Number(item.quantity || 0)), 0);
      return sum + (Number(order.total || 0) - orderCost);
    }, 0);

    res.status(200).json({
      success: true,
      data: {
        today: {
          totalSales: totalToday,
          invoices: todayOrders.length,
          pieces: todayOrders.reduce((sum, order) => sum + (order.items || []).reduce((itemSum, item) => itemSum + Number(item.quantity || 0), 0), 0),
          discountTotal: totalDiscountToday,
          estimatedProfit: totalProfitToday,
          cashSales: cashSalesToday,
          cardSales: cardSalesToday,
          mixedSales: mixedSalesToday
        },
        month: {
          totalSales: totalMonth,
          invoices: monthOrders.length,
          bestDay: Object.values(salesByDayMap).sort((a, b) => b.total - a.total)[0] || null,
          salesByDay: Object.values(salesByDayMap).sort((a, b) => a.date.localeCompare(b.date))
        },
        topProducts: topProductsRaw,
        lowProducts: lowProductsList,
        recentSales: recentSalesFormatted,
        recentTodaySales: recentSalesFormatted.filter((sale) => new Date(sale.createdAt) >= todayStart)
      }
    });
  } catch (error) {
    console.error('POS SUMMARY FAILED', error);
    res.status(500).json({ success: false, message: error.message || 'Failed to load POS summary' });
  }
};

// @desc    Get active cashier shift
// @route   GET /api/orders/pos/shift/current
// @access  Private/Admin/Cashier
exports.getCurrentPosShift = async (req, res) => {
  try {
    const targetCashierId = req.user?.role === 'cashier' ? req.user._id : (req.query.cashierId || req.user?._id);
    const shift = await CashierShift.findOne({ cashier: targetCashierId, status: 'open' })
      .populate('cashier', 'name email')
      .lean();

    if (!shift) {
      return res.status(200).json({ success: true, data: null });
    }

    const liveSummary = await buildShiftSummary(shift.cashier._id || shift.cashier, shift.openedAt, shift._id);

    return res.status(200).json({
      success: true,
      data: {
        ...shift,
        ...liveSummary,
        expectedTotal: liveSummary.totalSales
      }
    });
  } catch (error) {
    console.error('GET CURRENT SHIFT FAILED', error);
    res.status(500).json({ success: false, message: error.message || 'Failed to load current shift' });
  }
};

// @desc    Open cashier shift
// @route   POST /api/orders/pos/shift/open
// @access  Private/Admin/Cashier
exports.openPosShift = async (req, res) => {
  try {
    const cashierId = req.user?._id;
    const existingShift = await CashierShift.findOne({ cashier: cashierId, status: 'open' });
    if (existingShift) {
      const populatedExisting = await CashierShift.findById(existingShift._id).populate('cashier', 'name email').lean();
      return res.status(200).json({
        success: true,
        reused: true,
        message: 'A shift is already open for this cashier',
        data: populatedExisting
      });
    }

    const openingFloat = Math.max(0, Number(req.body?.openingFloat || 0));
    const notes = String(req.body?.notes || '').trim();

    const shift = await CashierShift.create({
      cashier: cashierId,
      openingFloat,
      notes,
      status: 'open'
    });

    const populated = await CashierShift.findById(shift._id).populate('cashier', 'name email').lean();
    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    console.error('OPEN SHIFT FAILED', error);
    res.status(500).json({ success: false, message: error.message || 'Failed to open shift' });
  }
};

// @desc    Close cashier shift
// @route   POST /api/orders/pos/shift/close
// @access  Private/Admin/Cashier
exports.closePosShift = async (req, res) => {
  try {
    const cashierId = req.user?._id;
    const shift = await CashierShift.findOne({ cashier: cashierId, status: 'open' });
    if (!shift) {
      return res.status(404).json({ success: false, message: 'No active shift found to close' });
    }

    const liveSummary = await buildShiftSummary(cashierId, shift.openedAt, shift._id);
    const actualCash = Math.max(0, Number(req.body?.actualCash ?? liveSummary.expectedCash ?? 0));
    const actualCard = Math.max(0, Number(req.body?.actualCard ?? liveSummary.expectedCard ?? 0));
    const notes = String(req.body?.notes || shift.notes || '').trim();

    shift.closedAt = new Date();
    shift.status = 'closed';
    shift.expectedCash = Number(liveSummary.expectedCash || 0);
    shift.expectedCard = Number(liveSummary.expectedCard || 0);
    shift.expectedTotal = Number(liveSummary.totalSales || 0);
    shift.actualCash = actualCash;
    shift.actualCard = actualCard;
    shift.actualTotal = actualCash + actualCard;
    shift.varianceCash = actualCash - shift.expectedCash;
    shift.varianceCard = actualCard - shift.expectedCard;
    shift.varianceTotal = shift.actualTotal - shift.expectedTotal;
    shift.invoicesCount = Number(liveSummary.invoicesCount || 0);
    shift.piecesCount = Number(liveSummary.piecesCount || 0);
    shift.discountTotal = Number(liveSummary.discountTotal || 0);
    shift.refunds = Number(liveSummary.refunds || 0);
    shift.estimatedProfit = Number(liveSummary.estimatedProfit || 0);
    shift.notes = notes;
    const closed = await CashierShift.updateOne({_id:shift._id, status:'open', __v:shift.__v,pendingWrites:{$not:{$gt:0}}},
      {$set: Object.fromEntries(shift.modifiedPaths().map(path=>[path,shift.get(path)]))});
    if(!closed.modifiedCount) return res.status(409).json({success:false,code:'SHIFT_CHANGED'});

    const populated = await CashierShift.findById(shift._id).populate('cashier', 'name email').lean();
    res.status(200).json({ success: true, data: populated });
  } catch (error) {
    console.error('CLOSE SHIFT FAILED', error);
    res.status(500).json({ success: false, message: error.message || 'Failed to close shift' });
  }
};

// @desc    Void POS order and restore stock
// @route   PUT /api/orders/:id/void-pos
// @access  Private/Admin/Cashier
const changeStatus = mode => async(req,res) => {
  try {
    const data=await orders.transition(req.params.id,mode,req.body || {},req.user);
    if(data.$locals.previousStatus!==data.status) {
      setImmediate(()=>notifyCustomerAboutOrderStatus(data,data.status).catch(()=>{}));
    }
    res.json({success:true,data});
  } catch(error){respondError(res,error);}
};
exports.voidPosOrder = changeStatus('void');

// @desc    Reset demo sales, orders, analytics, and targets
// @route   POST /api/orders/reset-demo
// @access  Private/Admin/Cashier
exports.resetDemoData = async (req, res) => {
  if (!require('../config/devDatabase').isDevDatabase() || mongoose.connection.name !== 'aram_dev') {
    return res.status(403).json({success:false,code:'DEV_ONLY'});
  }
  try {
    const orders = await Order.find().lean();

    for (const order of orders) {
      if (Array.isArray(order.items) && order.items.length > 0) {
        await restoreOrderStock(order.items);
      }
    }

    const [ordersResult, analyticsResult, shiftsResult] = await Promise.all([
      Order.deleteMany({}),
      Analytics.deleteMany({}),
      CashierShift.deleteMany({})
    ]);

    let settings = await Setting.findOne();
    if (!settings) {
      settings = await Setting.create({});
    }

    settings.monthlySalesTarget = 0;
    settings.weeklySalesTarget = 0;
    await settings.save();

    res.status(200).json({
      success: true,
      message: 'Demo data reset successfully',
      data: {
        ordersDeleted: ordersResult.deletedCount || 0,
        visitsDeleted: analyticsResult.deletedCount || 0,
        shiftsDeleted: shiftsResult.deletedCount || 0
      }
    });
  } catch (error) {
    console.error('RESET DEMO DATA FAILED', error);
    res.status(500).json({ success: false, message: error.message || 'Failed to reset demo data' });
  }
};

// @desc    Get recent POS shifts
// @route   GET /api/orders/pos/shifts
// @access  Private/Admin
exports.getPosShifts = async (req, res) => {
  try {
    const limit = Math.min(20, Math.max(1, Number(req.query.limit || 8)));
    const shifts = await CashierShift.find()
      .populate('cashier', 'name email')
      .sort({ openedAt: -1 })
      .limit(limit)
      .lean();

    res.status(200).json({ success: true, data: shifts });
  } catch (error) {
    console.error('GET POS SHIFTS FAILED', error);
    res.status(500).json({ success: false, message: error.message || 'Failed to load shifts' });
  }
};

// @desc    Get staff order alerts for new online orders
// @route   GET /api/orders/alerts
// @access  Private/Admin/Cashier
exports.getOrderAlerts = async (req, res) => {
  try {
    const limit = Math.min(20, Math.max(1, Number(req.query.limit || 8)));
    const statuses = ['pending_payment', 'pending', 'confirmed', 'processing'];
    const orders = await Order.find({
      salesChannel: 'online',
      status: { $in: statuses }
    })
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate('user', 'name email')
      .lean();

    const alerts = orders.map((order) => ({
      _id: order._id,
      invoiceNumber: order.invoiceNumber,
      status: order.status,
      total: Number(order.total || 0),
      createdAt: order.createdAt,
      paymentMethod: order.payment?.method || 'unknown',
      customerName: order.shippingAddress?.fullName || order.user?.name || 'Guest customer',
      customerEmail: order.shippingAddress?.email || order.user?.email || '',
      receiptImage: order.payment?.receiptImage || '',
      needsReview: order.status === 'pending_payment'
    }));

    res.status(200).json({
      success: true,
      count: alerts.length,
      data: alerts
    });
  } catch (error) {
    console.error('GET ORDER ALERTS FAILED', error);
    res.status(500).json({ success: false, message: error.message || 'Failed to load alerts' });
  }
};

// @desc    Mark online order alert as preparing
// @route   PUT /api/orders/:id/prepare
// @access  Private/Admin/Cashier
exports.markOrderPreparing = changeStatus('prepare');


// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .sort('-createdAt')
      .populate('items.product', 'images slug name');
    res.status(200).json({ success: true, count: orders.length, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all orders (Paginated + Server-side Search)
// @route   GET /api/orders
// @access  Private/Admin
exports.getOrders = async (req, res) => {
  try {
     const page = parseInt(req.query.page, 10) || 1;
     const limit = parseInt(req.query.limit, 10) || 15;
     const search = req.query.search || '';
     const status = req.query.status || 'All';

     let matchCriteria = {};
     if (status !== 'All') matchCriteria.status = status;

     // If searching by Order ID exactly:
     if (search && mongoose.Types.ObjectId.isValid(search)) {
        matchCriteria._id = new mongoose.Types.ObjectId(search);
     }

     const pipeline = [
       {
         $lookup: {
           from: "users",
           localField: "user",
           foreignField: "_id",
           as: "userData"
         }
       },
       { $unwind: { path: "$userData", preserveNullAndEmptyArrays: true } }
     ];

     // Regex text searching safely applied after lookup
     if (search && !mongoose.Types.ObjectId.isValid(search)) {
       pipeline.push({
         $match: {
           $or: [
             { "userData.name": { $regex: search, $options: 'i' } },
             { "userData.email": { $regex: search, $options: 'i' } },
             { "shippingAddress.fullName": { $regex: search, $options: 'i' } },
             { "shippingAddress.email": { $regex: search, $options: 'i' } },
             { "shippingAddress.phone": { $regex: search, $options: 'i' } }
           ]
         }
       });
     }

     // Apply status or ID matcher
     pipeline.push({ $match: matchCriteria });

     // Fetch Metadata + Paginate
     pipeline.push({
       $facet: {
         metadata: [{ $count: "total" }, { $addFields: { page: page } }],
         data: [{ $sort: { createdAt: -1 } }, { $skip: (page - 1) * limit }, { $limit: limit }]
       }
     });

     const results = await Order.aggregate(pipeline);
     const total = results[0].metadata.length > 0 ? results[0].metadata[0].total : 0;
     const data = results[0].data;

     // Format output back to simulate .populate() structure to save frontend refactor
     const formattedData = data.map(order => ({
        ...order,
        user: order.userData ? { 
           _id: order.userData._id, 
           name: order.userData.name, 
           email: order.userData.email 
        } : null
     }));

     res.status(200).json({ 
       success: true, 
       count: formattedData.length,
       total,
       page,
       pages: Math.ceil(total / limit),
       data: formattedData 
     });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get Single Order by ID
// @route   GET /api/orders/:id
// @access  Private
exports.getOrderById = async (req, res) => {
   try {
     const order = await Order.findById(req.params.id)
       .populate('user', 'name email')
       .populate('items.product', 'sku slug images'); // To support deep rendering checks

     if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
     
     // Enforce private ownership safely
     if (!['admin', 'cashier'].includes(req.user.role) && (!order.user || order.user._id.toString() !== req.user._id.toString())) {
       return res.status(403).json({ success: false, message: 'User not authorized to read this order' });
     }

     res.status(200).json({ success: true, data: order });
   } catch (error) {
     res.status(500).json({ success: false, message: error.message });
   }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
exports.updateOrderStatus = changeStatus('admin');
exports.cancelOrder = changeStatus('cancel');

// @desc    Mark order as paid (Manual for COD)
// @route   PUT /api/orders/:id/pay
// @access  Private/Admin
exports.updateOrderToPaid = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    
    order.payment.status = 'paid';
    await order.save();
    res.status(200).json({ success: true, data: order });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Get Aggregated Admin Stats
// @route   GET /api/orders/stats
// @access  Private/Admin
exports.getAdminStats = async (req, res) => {
  try {
    const { timeframe } = req.query; // 'today', 'week', 'month', 'year', 'all'
    let dateFilter = {};
    const now = new Date();

    if (timeframe === 'today') {
      dateFilter = { createdAt: { $gte: new Date(now.setHours(0, 0, 0, 0)) } };
    } else if (timeframe === 'week') {
      const weekAgo = new Date(now.setDate(now.getDate() - 7));
      dateFilter = { createdAt: { $gte: weekAgo } };
    } else if (timeframe === 'month') {
      const monthAgo = new Date(now.setMonth(now.getMonth() - 1));
      dateFilter = { createdAt: { $gte: monthAgo } };
    } else if (timeframe === 'year') {
      const yearAgo = new Date(now.setFullYear(now.getFullYear() - 1));
      dateFilter = { createdAt: { $gte: yearAgo } };
    }

    const User = require('../models/User');
    const Product = require('../models/Product');
    const Setting = require('../models/Setting');

    const [orders, users, products, topProductsAgg, settings] = await Promise.all([
      Order.find(dateFilter),
      User.find(dateFilter),
      Product.find(dateFilter),
      Order.aggregate([
        { $unwind: "$items" },
        { $group: { _id: "$items.product", qtysold: { $sum: "$items.quantity" }, name: { $first: "$items.name" } } },
        { $sort: { qtysold: -1 } },
        { $limit: 5 }
      ]),
      Setting.findOne()
    ]);

    const revenueAdjustment = Number(settings?.dashboardRevenueAdjustment || 0);
    const ordersAdjustment = Number(settings?.dashboardOrdersAdjustment || 0);
    const rawRevenue = orders.reduce((acc, curr) => acc + (curr.totalAmount || curr.total || 0), 0);
    const totalRevenue = Math.max(0, rawRevenue + revenueAdjustment);
    const totalOrders = Math.max(0, orders.length + ordersAdjustment);
    
    // Top 5 formatting
    const topProducts = topProductsAgg.map(p => ({
      id: p._id,
      name: p.name?.en || p.name || 'Unknown Product',
      names: typeof p.name === 'object' ? p.name : null,
      quantitySold: p.qtysold
    }));

    // For Chart.js/Recharts: Revenue by day (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(now.getDate() - 30);
    const revenueByDayRaw = await Order.aggregate([
      { $match: { createdAt: { $gte: thirtyDaysAgo } } },
      { $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          revenue: { $sum: { $cond: [{ $isNumber: "$totalAmount" }, "$totalAmount", "$total"] } }
      }},
      { $sort: { _id: 1 } }
    ]);

    // Donut chart: Orders by status
    const ordersByStatusRaw = await Order.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } }
    ]);
    const ordersByStatus = ordersByStatusRaw.map(s => ({
      name: s._id || 'Pending',
      value: s.count
    }));

    // Trends: compare last 30 days to previous 30 days
    const sixtyDaysAgo = new Date(thirtyDaysAgo);
    sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 30);
    const lastMonthOrders = await Order.find({ createdAt: { $gte: sixtyDaysAgo, $lt: thirtyDaysAgo } });
    const lastMonthUsers = await User.find({ createdAt: { $gte: sixtyDaysAgo, $lt: thirtyDaysAgo } });
    
    const currMonthOrders = await Order.find({ createdAt: { $gte: thirtyDaysAgo } });
    const currMonthUsers = await User.find({ createdAt: { $gte: thirtyDaysAgo } });

    const revLast = lastMonthOrders.reduce((acc, curr) => acc + (curr.totalAmount || curr.total || 0), 0);
    const revCurr = currMonthOrders.reduce((acc, curr) => acc + (curr.totalAmount || curr.total || 0), 0);
    
    const calculateTrend = (curr, prev) => {
      if (prev === 0) return curr > 0 ? 100 : 0;
      return Number((((curr - prev) / prev) * 100).toFixed(1));
    };

    const trends = {
      revenue: calculateTrend(revCurr, revLast),
      orders: calculateTrend(currMonthOrders.length, lastMonthOrders.length),
      users: calculateTrend(currMonthUsers.length, lastMonthUsers.length),
    };

    // Low stock alert (critical stock: 1-2 pieces only)
    const lowStockProductsRaw = await Product.find({ 
      $or: [
        { stock: { $lte: 2, $gt: 0 }, "variants.0": { $exists: false } },
        { "stockControl.totalStock": { $lte: 2, $gt: 0 } }
      ]
    }).limit(10).lean();

    const outOfStockProductsRaw = await Product.find({
      $or: [
        { stock: { $lte: 0 }, "variants.0": { $exists: false } },
        { "stockControl.totalStock": { $lte: 0 } }
      ]
    }).limit(10).lean();
    
    const lowStockAlerts = lowStockProductsRaw.map(p => ({
      id: p._id,
      name: p.name?.en || p.name,
      stock: p.variants?.length ? p.stockControl?.totalStock : p.stock,
      image: p.images?.[0]?.url || ''
    }));

    const Analytics = require('../models/Analytics');
    
    const dt = new Date();
    const todayStr = dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0');
    const todayStat = await Analytics.findOne({ date: todayStr });
    const visitsToday = todayStat ? todayStat.visits : 0;

    const dtWeek = new Date();
    dtWeek.setDate(dtWeek.getDate() - 7);
    const weekStr = dtWeek.getFullYear() + '-' + String(dtWeek.getMonth() + 1).padStart(2, '0') + '-' + String(dtWeek.getDate()).padStart(2, '0');
    const weekStats = await Analytics.aggregate([
      { $match: { date: { $gte: weekStr } } },
      { $group: { _id: null, total: { $sum: "$visits" } } }
    ]);
    const visitsWeek = weekStats.length > 0 ? weekStats[0].total : 0;

    const dtMonth = new Date();
    dtMonth.setMonth(dtMonth.getMonth() - 1);
    const monthStr = dtMonth.getFullYear() + '-' + String(dtMonth.getMonth() + 1).padStart(2, '0') + '-' + String(dtMonth.getDate()).padStart(2, '0');
    const monthStats = await Analytics.aggregate([
      { $match: { date: { $gte: monthStr } } },
      { $group: { _id: null, total: { $sum: "$visits" } } }
    ]);
    const visitsMonth = monthStats.length > 0 ? monthStats[0].total : 0;

    const totalVisitStats = await Analytics.aggregate([
      { $group: { _id: null, total: { $sum: "$visits" } } }
    ]);
    const visitsAllTime = totalVisitStats.length > 0 ? totalVisitStats[0].total : 0;

    res.status(200).json({
      success: true,
      data: {
        totalRevenue: totalRevenue.toFixed(2),
        totalOrders,
        totalUsers: users.length,
        totalProducts: products.length,
        topProducts,
        revenueByDay: revenueByDayRaw.map(r => ({ date: r._id, revenue: r.revenue })),
        ordersByStatus,
        trends,
        lowStockAlerts,
        inventoryStats: {
          totalUnits: products.reduce((sum, product) => {
            const qty = product.variants?.length ? (product.stockControl?.totalStock || 0) : (product.stock || 0);
            return sum + qty;
          }, 0),
          lowStockCount: lowStockProductsRaw.length,
          outOfStockCount: outOfStockProductsRaw.length
        },
        visitorStats: {
          today: visitsToday,
          week: visitsWeek,
          month: visitsMonth,
          allTime: visitsAllTime
        }
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error calculating stats' });
  }
};

// @desc    Export Orders to CSV
// @route   GET /api/orders/export
// @access  Private/Admin
exports.exportOrdersCSV = async (req, res) => {
  try {
    const orders = await Order.find().populate('user', 'name email').sort('-createdAt').lean();
    // Quote every cell and neutralise spreadsheet formulas (=, +, -, @).
    const cell = (value) => {
      const text = String(value ?? '');
      return `"${(/^[=+\-@]/.test(text) ? `'${text}` : text).replace(/"/g, '""')}"`;
    };
    const header = ['Invoice', 'Order ID', 'Date', 'Channel', 'Customer', 'Phone', 'Email', 'Total', 'Status', 'Payment'];
    const rows = orders.map((order) => [
      order.invoiceNumber,
      order._id,
      new Date(order.createdAt).toISOString().slice(0, 10),
      order.salesChannel,
      order.shippingAddress?.fullName || order.user?.name || '',
      order.shippingAddress?.phone || '',
      order.shippingAddress?.email || order.user?.email || '',
      order.total,
      order.status,
      order.payment?.method,
    ].map(cell).join(','));

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename=aram-orders.csv');
    res.status(200).send('﻿' + [header.join(','), ...rows].join('\n'));
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Upload Post-Checkout Receipt
// @route   POST /api/orders/:id/receipt
// @access  Public
// @route   GET /api/orders/public/:id
// @access  Public
exports.getPublicOrderStatus = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).lean();
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    res.status(200).json({
      success: true,
      data: {
        _id: order._id,
        invoiceNumber: order.invoiceNumber,
        status: order.status,
        trackingNumber: order.trackingNumber || '',
        preferredLanguage: getOrderPreferredLanguage(order),
        fullName: String(order.shippingAddress?.fullName || '').trim().split(/\s+/)[0] || '',
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
        items: (order.items || []).map((item) => ({
          name: item.name,
          quantity: item.quantity
        }))
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    In-store (cashier) sales for a date range, for the owner
// @route   GET /api/orders/pos/sales?from=YYYY-MM-DD&to=YYYY-MM-DD&cashier=<userId>
// @access  Private/Admin
// Days are Turkey days (UTC+3). Voided sales are counted separately and left out of the totals.
const TR_OFFSET = '+03:00';
const isDay = (value) => /^\d{4}-\d{2}-\d{2}$/.test(String(value || ''));
const turkeyToday = () => new Date(Date.now() + 3 * 3600 * 1000).toISOString().slice(0, 10);

exports.getPosSales = async (req, res) => {
  try {
    const from = isDay(req.query.from) ? req.query.from : turkeyToday();
    const to = isDay(req.query.to) ? req.query.to : from;
    const start = new Date(`${from}T00:00:00.000${TR_OFFSET}`);
    const end = new Date(`${to}T23:59:59.999${TR_OFFSET}`);
    if (end < start) return res.status(400).json({ success: false, message: 'End date is before start date' });

    const filter = { salesChannel: 'pos', createdAt: { $gte: start, $lte: end } };
    if (req.query.cashier && mongoose.Types.ObjectId.isValid(req.query.cashier)) {
      filter.createdBy = new mongoose.Types.ObjectId(req.query.cashier);
    }

    const orders = await Order.find(filter)
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(2000)
      .lean();

    const totals = { sales: 0, invoices: 0, pieces: 0, cash: 0, card: 0, discount: 0, profit: 0, voided: 0, voidedTotal: 0 };
    const byProduct = new Map();
    const byCashier = new Map();
    const byDay = new Map();

    const sales = orders.map((order) => {
      const voided = order.status === 'cancelled';
      const items = (order.items || []).map((item) => ({
        name: item.name, sku: item.sku, color: item.color, size: item.size,
        quantity: Number(item.quantity || 0), price: Number(item.price || 0),
      }));
      const total = Number(order.total || 0);
      const method = String(order.payment?.method || 'cash').toLowerCase();

      if (voided) {
        totals.voided += 1;
        totals.voidedTotal += total;
      } else {
        const pieces = items.reduce((sum, item) => sum + item.quantity, 0);
        const cost = (order.items || []).reduce((sum, item) => sum + Number(item.costPrice || 0) * Number(item.quantity || 0), 0);
        totals.sales += total;
        totals.invoices += 1;
        totals.pieces += pieces;
        totals.discount += Number(order.discountAmount || 0);
        totals.profit += total - cost;
        if (method === 'card') totals.card += Number(order.payment?.cardAmount || total);
        else if (method === 'mixed') { totals.cash += Number(order.payment?.cashAmount || 0); totals.card += Number(order.payment?.cardAmount || 0); }
        else totals.cash += Number(order.payment?.cashAmount || total);

        for (const item of order.items || []) {
          const key = String(item.product || item.name);
          const row = byProduct.get(key) || { name: item.name, sku: item.sku, quantity: 0, revenue: 0 };
          row.quantity += Number(item.quantity || 0);
          row.revenue += Number(item.quantity || 0) * Number(item.price || 0);
          byProduct.set(key, row);
        }

        const cashierKey = String(order.createdBy?._id || 'unknown');
        const cashierRow = byCashier.get(cashierKey) || { _id: order.createdBy?._id || null, name: order.createdBy?.name || '-', email: order.createdBy?.email || '', invoices: 0, total: 0 };
        cashierRow.invoices += 1;
        cashierRow.total += total;
        byCashier.set(cashierKey, cashierRow);

        const day = new Date(new Date(order.createdAt).getTime() + 3 * 3600 * 1000).toISOString().slice(0, 10);
        const dayRow = byDay.get(day) || { date: day, invoices: 0, total: 0 };
        dayRow.invoices += 1;
        dayRow.total += total;
        byDay.set(day, dayRow);
      }

      return {
        _id: order._id,
        invoiceNumber: order.invoiceNumber,
        createdAt: order.createdAt,
        cashier: order.createdBy ? { name: order.createdBy.name, email: order.createdBy.email } : null,
        customerName: order.shippingAddress?.fullName || '',
        paymentMethod: method,
        discountAmount: Number(order.discountAmount || 0),
        total,
        voided,
        items,
      };
    });

    const cashiers = await User.find({ role: 'cashier' }).select('name email').sort({ name: 1 }).lean();

    res.status(200).json({
      success: true,
      data: {
        range: { from, to },
        totals,
        products: [...byProduct.values()].sort((a, b) => b.quantity - a.quantity),
        byCashier: [...byCashier.values()].sort((a, b) => b.total - a.total),
        byDay: [...byDay.values()].sort((a, b) => a.date.localeCompare(b.date)),
        sales,
        cashiers,
      },
    });
  } catch (error) {
    console.error('GET POS SALES FAILED', error);
    res.status(500).json({ success: false, message: 'Failed to load store sales' });
  }
};
