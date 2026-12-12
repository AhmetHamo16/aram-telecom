import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { backendOrigin } from '../../../services/api';
import { orderService } from '../../../services/orderService';
import Loader from '../../../components/shared/Loader';
import useTranslation from '../../../hooks/useTranslation';
import useCurrencyStore from '../../../store/useCurrencyStore';
import toast from 'react-hot-toast';
import { escapeHtml } from '../../../utils/escapeHtml';
import { orderNumber } from '../../../utils/orderLabels';
import { resolveAssetUrl as resolveSharedAssetUrl } from '../../../utils/assets';

const NEXT_STATUS = {
  pending: ['confirmed', 'cancelled'],
  pending_payment: ['confirmed', 'cancelled'],
  confirmed: ['shipped', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  out_for_delivery: ['delivered', 'returned'],
  shipped: ['delivered', 'returned'],
  delivered: ['returned'],
};

const OrderDetails = () => {
  const { t, language } = useTranslation('admin');
  const formatPrice = useCurrencyStore((state) => state.formatPrice);
  const ui = {
    en: {
      loadError: 'Failed to load order details',
      statusError: 'Failed to update status',
      trackingError: 'Failed to bind tracking.',
      paidError: 'Failed to mark as paid',
      guestCustomer: 'Guest Customer',
      noEmail: 'No email provided',
      printAddress: 'Print Address',
      printInvoice: 'Print Invoice',
      placedOn: 'Placed on',
      verifyCodPaid: 'Verify COD Paid',
      confirmPayment: 'Confirm Payment',
      rejectPayment: 'Reject Payment',
      markShipped: 'Mark as Shipped',
      markDelivered: 'Mark as Delivered',
      cancelOrder: 'Cancel Order',
      subtotal: 'Subtotal',
      grandTotal: 'Grand Total',
      statusTracking: 'Status & Tracking',
      fulfillmentState: 'Fulfillment State',
      paymentState: 'Payment State',
      enlargeHint: 'Click image to enlarge',
      trackingToken: 'Tracking Token',
      unassignedSequence: 'Unassigned Sequence',
      customerProfile: 'Customer Profile',
      shippingDestination: 'Shipping Destination',
    },
    ar: {
      loadError: 'فشل تحميل تفاصيل الطلب',
      statusError: 'فشل تحديث الحالة',
      trackingError: 'فشل حفظ رقم التتبع',
      paidError: 'فشل تحديث حالة الدفع',
      guestCustomer: 'عميل ضيف',
      noEmail: 'لا يوجد بريد إلكتروني',
      printAddress: 'طباعة العنوان',
      printInvoice: 'طباعة الفاتورة',
      placedOn: 'تم إنشاء الطلب بتاريخ',
      verifyCodPaid: 'تأكيد دفع COD',
      confirmPayment: 'تأكيد الدفع',
      rejectPayment: 'رفض الدفع',
      markShipped: 'تحديده كمشحون',
      markDelivered: 'تحديده كمسلّم',
      cancelOrder: 'إلغاء الطلب',
      subtotal: 'الإجمالي الفرعي',
      grandTotal: 'الإجمالي النهائي',
      statusTracking: 'الحالة والتتبع',
      fulfillmentState: 'حالة التنفيذ',
      paymentState: 'حالة الدفع',
      enlargeHint: 'اضغط على الصورة للتكبير',
      trackingToken: 'رمز التتبع',
      unassignedSequence: 'لم يتم تعيينه بعد',
      customerProfile: 'بيانات العميل',
      shippingDestination: 'عنوان الشحن',
    },
    tr: {
      loadError: 'Sipariş detayları yüklenemedi',
      statusError: 'Durum güncellenemedi',
      trackingError: 'Takip numarası kaydedilemedi',
      paidError: 'Ödeme güncellenemedi',
      guestCustomer: 'Misafir Müşteri',
      noEmail: 'E-posta yok',
      printAddress: 'Adres Yazdır',
      printInvoice: 'Fatura Yazdır',
      placedOn: 'Oluşturma tarihi',
      verifyCodPaid: 'COD Ödemesini Onayla',
      confirmPayment: 'Ödemeyi Onayla',
      rejectPayment: 'Ödemeyi Reddet',
      markShipped: 'Kargolandı Olarak İşaretle',
      markDelivered: 'Teslim Edildi Olarak İşaretle',
      cancelOrder: 'Siparişi İptal Et',
      subtotal: 'Ara Toplam',
      grandTotal: 'Genel Toplam',
      statusTracking: 'Durum ve Takip',
      fulfillmentState: 'Sipariş Durumu',
      paymentState: 'Ödeme Durumu',
      enlargeHint: 'Büyütmek için görseli tıklayın',
      trackingToken: 'Takip Kodu',
      unassignedSequence: 'Henüz atanmadı',
      customerProfile: 'Müşteri Profili',
      shippingDestination: 'Teslimat Adresi',
    },
  }[language];
  const fixedUi = {
    ar: {
      loadError: 'فشل تحميل تفاصيل الطلب',
      statusError: 'فشل تحديث الحالة',
      trackingError: 'فشل حفظ رقم التتبع',
      paidError: 'فشل تحديث حالة الدفع',
      guestCustomer: 'عميل ضيف',
      noEmail: 'لا يوجد بريد إلكتروني',
      printAddress: 'طباعة العنوان',
      printInvoice: 'طباعة الفاتورة',
      placedOn: 'تم إنشاء الطلب بتاريخ',
      verifyCodPaid: 'تأكيد دفع COD',
      confirmPayment: 'تأكيد الدفع',
      rejectPayment: 'رفض الدفع',
      markShipped: 'تحديده كمشحون',
      markDelivered: 'تحديده كمسلّم',
      cancelOrder: 'إلغاء الطلب',
      subtotal: 'الإجمالي الفرعي',
      grandTotal: 'الإجمالي النهائي',
      statusTracking: 'الحالة والتتبع',
      fulfillmentState: 'حالة التنفيذ',
      paymentState: 'حالة الدفع',
      enlargeHint: 'اضغط على الصورة للتكبير',
      trackingToken: 'رمز التتبع',
      unassignedSequence: 'لم يتم تعيينه بعد',
      customerProfile: 'بيانات العميل',
      shippingDestination: 'عنوان الشحن',
    },
    tr: {
      loadError: 'Sipariş detayları yüklenemedi',
      statusError: 'Durum güncellenemedi',
      trackingError: 'Takip numarası kaydedilemedi',
      paidError: 'Ödeme güncellenemedi',
      guestCustomer: 'Misafir Müşteri',
      printAddress: 'Adres Yazdır',
      printInvoice: 'Fatura Yazdır',
      placedOn: 'Oluşturma tarihi',
      verifyCodPaid: 'COD Ödemesini Onayla',
      confirmPayment: 'Ödemeyi Onayla',
      rejectPayment: 'Ödemeyi Reddet',
      markShipped: 'Kargolandı Olarak İşaretle',
      markDelivered: 'Teslim Edildi Olarak İşaretle',
      cancelOrder: 'Siparişi İptal Et',
      fulfillmentState: 'Sipariş Durumu',
      paymentState: 'Ödeme Durumu',
      enlargeHint: 'Büyütmek için görseli tıklayın',
      unassignedSequence: 'Henüz atanmadı',
      customerProfile: 'Müşteri Profili',
    },
  }[language] || {};
  const uiText = { ...ui, ...fixedUi };
  const L = {
    ar: { back: 'رجوع', image: 'الصورة', item: 'المنتج', variant: 'رمز النوع', qty: 'الكمية', lineTotal: 'المجموع', shipping: 'الشحن', editTracking: 'تعديل', receipt: 'إيصال التحويل', accountId: 'رقم الحساب', guestOrder: 'طلب بدون حساب', name: 'الاسم', email: 'البريد الإلكتروني', base: 'أساسي',
      pay: { pending_payment: 'بانتظار الدفع', pending: 'بانتظار الدفع', paid: 'مدفوع', failed: 'فشل الدفع', refunded: 'مسترد', rejected: 'مرفوض' }, method: { cod: 'الدفع عند الاستلام', iban: 'تحويل بنكي (IBAN)', mixed: 'دفع مختلط', bank_transfer: 'تحويل بنكي', cash: 'نقدًا', card: 'بطاقة' } },
    en: { back: 'Back', image: 'Image', item: 'Item', variant: 'Variant code', qty: 'Qty', lineTotal: 'Total', shipping: 'Shipping', editTracking: 'Edit', receipt: 'Transfer receipt', accountId: 'Account ID', guestOrder: 'Guest order', name: 'Name', email: 'Email', base: 'Base',
      pay: { pending_payment: 'Awaiting payment', pending: 'Awaiting payment', paid: 'Paid', failed: 'Failed', refunded: 'Refunded', rejected: 'Rejected' }, method: { cod: 'Cash on delivery', iban: 'Bank transfer (IBAN)', mixed: 'Mixed', bank_transfer: 'Bank transfer', cash: 'Cash', card: 'Card' } },
    tr: { back: 'Geri', image: 'Görsel', item: 'Ürün', variant: 'Varyant kodu', qty: 'Adet', lineTotal: 'Toplam', shipping: 'Kargo', editTracking: 'Düzenle', receipt: 'Havale dekontu', accountId: 'Hesap no', guestOrder: 'Misafir sipariş', name: 'Ad', email: 'E-posta', base: 'Temel',
      pay: { pending_payment: 'Ödeme bekleniyor', pending: 'Ödeme bekleniyor', paid: 'Ödendi', failed: 'Başarısız', refunded: 'İade edildi', rejected: 'Reddedildi' }, method: { cod: 'Kapıda ödeme', iban: 'Havale / EFT (IBAN)', mixed: 'Karma ödeme', bank_transfer: 'Havale / EFT', cash: 'Nakit', card: 'Kart' } },
  }[language] || {};
  L.pay = L.pay || {}; L.method = L.method || {};
  const statusLabels = {
    pending_payment: {ar:'بانتظار الدفع',en:'Awaiting payment',tr:'Ödeme bekleniyor'}[language],
    pending: t?.common?.pending || 'Pending',
    confirmed: {ar:'مؤكد',en:'Confirmed',tr:'Onaylandı'}[language],
    processing: {ar:'قيد التجهيز',en:'Processing',tr:'Hazırlanıyor'}[language],
    shipped: t?.common?.shipped || 'Shipped',
    out_for_delivery: {ar:'مع المندوب',en:'Out for delivery',tr:'Dağıtımda'}[language],
    delivered: t?.common?.delivered || 'Delivered',
    returned: {ar:'مرتجع',en:'Returned',tr:'İade'}[language],
    cancelled: t?.common?.cancelled || 'Cancelled',
  };
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchOrder = async () => {
    try {
      setLoading(true);
      const res = await orderService.getOrderById(id);
      setOrder(res.data);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || uiText.loadError);
    } finally {
      setLoading(false);
    }
  };

   
  useEffect(() => {
    fetchOrder();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleStatusChange = async (newStatus) => {
    let trackingNumber = order.trackingNumber || null;
    if (newStatus === 'shipped' && !trackingNumber) {
      trackingNumber = window.prompt(
        language === 'ar'
          ? 'أدخل رقم التتبع لهذا الشحن. يمكنك تركه فارغًا إذا أردت.'
          : language === 'tr'
            ? 'Bu kargo için takip numarasını girin. İsterseniz boş bırakabilirsiniz.'
            : 'Enter tracking number for this shipment (optional):',
        ''
      );
      if (trackingNumber === null) return;
    }

    const statusName = statusLabels[newStatus] || newStatus;
    const confirmMessage = language === 'ar'
      ? `هل تريد تغيير حالة الطلب إلى «${statusName}»؟`
      : language === 'tr'
        ? `Sipariş durumu "${statusName}" olarak güncellensin mi?`
        : `Update this order's status to "${statusName}"?`;

    if (window.confirm(confirmMessage)) {
      try {
        await orderService.updateOrderStatus(order._id, newStatus, trackingNumber);
        fetchOrder();
      } catch (err) {
        console.error(err);
        toast.error(uiText.statusError);
      }
    }
  };

  const updateTracking = async () => {
     let trackingNumber = window.prompt(
       language === 'ar'
         ? 'تحديث رقم التتبع:'
         : language === 'tr'
           ? 'Takip numarasını güncelle:'
           : 'Update tracking number:',
       order.trackingNumber || ''
     );
     if (trackingNumber !== null) {
        try {
           await orderService.updateOrderStatus(order._id, order.status, trackingNumber);
           fetchOrder();
        } catch {
           toast.error(uiText.trackingError);
        }
     }
  };

  const handleManualPayment = async () => {
    const confirmMessage = language === 'ar'
      ? 'هل تريد تأكيد هذا الطلب كمدفوع رسميًا؟'
      : language === 'tr'
        ? 'Bu siparişi resmi olarak ödendi diye işaretlemek istiyor musunuz?'
        : (t?.orders?.verifyCodConfirm || 'Mark this Cash On Delivery (COD) order as officially Paid?');

    if (window.confirm(confirmMessage)) {
      try {
        await orderService.markAsPaid(order._id);
        fetchOrder();
      } catch (err) {
        console.error(err);
        toast.error(uiText.paidError);
      }
    }
  };

  const handleCancelOrder = async () => {
    const confirmMessage = language === 'ar'
      ? 'هل أنت متأكدة من إلغاء هذا الطلب؟'
      : language === 'tr'
        ? 'Bu siparişi iptal etmek istediğinizden emin misiniz?'
        : 'Are you certain you want to forcefully cancel this order? This action is heavily audited.';

    if (window.confirm(confirmMessage)) {
      try {
        await orderService.cancelOrder(order._id);
        fetchOrder();
      } catch (err) {
        console.error(err);
        toast.error(err.response?.data?.message || 'Failed to cancel order');
      }
    }
  };

  const printInvoice = () => {
    window.print();
  };

  const printShippingLabel = () => {
    const customerName = escapeHtml(order.user?.name || order.shippingAddress?.fullName || uiText.guestCustomer);
    const email = escapeHtml(order.user?.email || order.shippingAddress?.email || uiText.noEmail);
    const phone = escapeHtml(order.shippingAddress?.phone || '');
    const street = escapeHtml(order.shippingAddress?.street || '');
    const cityLine = escapeHtml(`${order.shippingAddress?.city || ''}${order.shippingAddress?.state ? `, ${order.shippingAddress.state}` : ''} ${order.shippingAddress?.zipCode || ''}`.trim());
    const country = escapeHtml(order.shippingAddress?.country || '');
    const number = escapeHtml(orderNumber(order));

    const printWindow = window.open('', '_blank', 'width=720,height=900');
    if (!printWindow) {
      toast.error(language === 'ar' ? 'تعذر فتح نافذة الطباعة' : language === 'tr' ? 'Yazdırma penceresi açılamadı' : 'Unable to open print window');
      return;
    }

    printWindow.document.write(`<!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8" /><title>ARAM - ${number}</title>
          <style>
            body { font-family: Georgia, 'Times New Roman', serif; padding: 28px; color: #24150f; background: #f1f5fa; }
            .card { border: 1px solid #8fb0d8; padding: 28px; max-width: 540px; background: linear-gradient(180deg, #fffdf8 0%, #f1f5fa 100%); box-shadow: 0 18px 40px rgba(15,42,77, 0.12); }
            .muted { color: #8b6b46; font-size: 11px; text-transform: uppercase; letter-spacing: 0.28em; margin: 0 0 10px; }
            .value { font-size: 18px; line-height: 1.8; }
            .title { font-size: 30px; margin: 0 0 20px; color: #0F1F38; }
            .order { margin-top: 20px; font-size: 13px; color: #6e5437; letter-spacing: 0.08em; text-transform: uppercase; }
            .rule { height: 1px; background: linear-gradient(90deg, #8fb0d8 0%, transparent 100%); margin: 16px 0; }
          </style>
        </head>
        <body>
          <div class="card">
            <p class="muted">ARAM Telecom</p>
            <h1 class="title">${customerName}</h1>
            <div class="rule"></div>
            <div class="value">
              <div>${phone}</div>
              <div>${email}</div>
              <div style="margin-top:12px;">${street}</div>
              <div>${cityLine}</div>
              <div>${country}</div>
            </div>
            <div class="order">ARAM · ${number}</div>
          </div>
          <script>window.onload = () => window.print();</script>
        </body>
      </html>`);
    printWindow.document.close();
  };

  const resolveAssetUrl = (value) => {
    const resolvedSharedUrl = resolveSharedAssetUrl(value, '');
    if (resolvedSharedUrl) return resolvedSharedUrl;
    if (!value) return '';
    if (typeof value === 'object') return resolveAssetUrl(value.url);
    if (typeof value === 'string' && value.includes('\\uploads\\')) {
      return `${backendOrigin}${value.slice(value.lastIndexOf('\\uploads\\')).replace(/\\/g, '/')}`;
    }
    if (typeof value === 'string' && value.startsWith('/uploads/')) {
      return `${backendOrigin}${value}`;
    }
    return value;
  };

  const resolveOrderItemImage = (item) => resolveAssetUrl(
    item?.image || item?.product?.images?.[0]?.url || item?.product?.images?.[0]
  );

  if (loading) return <div className="p-8"><Loader /></div>;
  if (error) return <div className="p-8 text-red-600 font-medium">Error: {error}</div>;
  if (!order) return <div className="p-8 text-black">Order not found.</div>;

  return (
    <div className="max-w-6xl mx-auto pb-12 print:p-0">
      
      {/* Header and Controls - Hidden When Printing */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4 print:hidden">
        <div>
          <Link to="/admin/orders" className="text-sm font-medium text-gray-500 hover:text-black mb-2 inline-block">
            &larr; {L.back || t?.common?.back || 'Back'}
          </Link>
          <h1 className="text-3xl font-serif text-black tracking-tight">{t?.orders?.title || 'Order'} #{order._id}</h1>
          <p className="text-sm text-gray-500 mt-1">{uiText.placedOn} {new Date(order.createdAt).toLocaleString()}</p>
        </div>
        
        <div className="flex flex-wrap gap-2">
          {order.payment?.method === 'cod' && order.payment?.status !== 'paid' && (
            <button 
              onClick={handleManualPayment}
              className="px-4 py-2 bg-green-50 text-green-700 border border-green-200 hover:bg-green-100 text-sm font-bold rounded shadow-sm transition-colors"
            >
              {uiText.verifyCodPaid}
            </button>
          )}


          {['confirmed','processing'].includes(order.status) && (
            <button 
              onClick={() => handleStatusChange('shipped')}
              className="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 text-sm font-bold rounded shadow-sm transition-colors"
            >
              {uiText.markShipped}
            </button>
          )}
          
          {order.status === 'shipped' && (
            <button 
              onClick={() => handleStatusChange('delivered')}
              className="px-4 py-2 bg-green-600 text-white hover:bg-green-700 text-sm font-bold rounded shadow-sm transition-colors"
            >
              {uiText.markDelivered}
            </button>
          )}
          
          <button 
            onClick={printShippingLabel}
            className="rounded-full border border-[#8fb0d8] bg-gradient-to-r from-[#0c1a30] via-[#0F2A4D] to-[#1d4f8f] px-5 py-2.5 text-sm font-bold uppercase tracking-[0.24em] text-[#eef3f9] shadow-[0_12px_30px_rgba(15,42,77,0.18)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_34px_rgba(15,42,77,0.24)]"
          >
            {uiText.printAddress}
          </button>

          <button 
            onClick={printInvoice}
            className="flex items-center gap-2 rounded-full border border-[#cad8ea] bg-white px-5 py-2.5 text-sm font-bold uppercase tracking-[0.24em] text-[#0F1F38] shadow-[0_10px_24px_rgba(36,21,15,0.08)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#fcf7f0]"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6.728 9H17.27a.75.75 0 01.75.75v5.5a.75.75 0 01-.75.75H6.728a.75.75 0 01-.75-.75v-5.5a.75.75 0 01.75-.75z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 9V5.25A2.25 2.25 0 0 1 10.5 3h3a2.25 2.25 0 0 1 2.25 2.25V9m-6.75 12h6.75a2.25 2.25 0 0 0 2.25-2.25v-2.625H5.25v2.625A2.25 2.25 0 0 0 7.5 21Z" />
            </svg>
            {uiText.printInvoice}
          </button>
          
          {order.status !== 'cancelled' && (
            <button 
              onClick={handleCancelOrder}
              className="px-4 py-2 bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 text-sm font-bold rounded shadow-sm transition-colors"
            >
              {uiText.cancelOrder}
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Items and Transaction Summary */}
        <div className="lg:col-span-2 space-y-8">
          
          <div className="bg-white border border-gray-200 rounded p-6 print:border-none print:shadow-none">
            <h2 className="text-lg font-serif mb-6 border-b pb-2">{t?.orders?.items || 'Items'}</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-gray-200 text-sm text-gray-500">
                    <th className="pb-3 font-medium text-start">{L.image}</th>
                    <th className="pb-3 font-medium text-start">{L.item}</th>
                    <th className="pb-3 font-medium text-start">{L.variant}</th>
                    <th className="pb-3 font-medium text-center">{L.qty}</th>
                    <th className="pb-3 font-medium text-end">{L.lineTotal}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {order.items.map((item, idx) => (
                    <tr key={idx}>
                      <td className="py-4 pr-4">
                        {resolveOrderItemImage(item) ? (
                          <img loading="lazy" src={resolveOrderItemImage(item)} alt={item.name} className="h-16 w-16 rounded object-cover border border-gray-200 bg-gray-50" />
                        ) : (
                          <div className="h-16 w-16 rounded border border-dashed border-gray-200 bg-gray-50" />
                        )}
                      </td>
                      <td className="py-4">
                        <div className="font-medium text-black">{item.name}</div>
                        <div className="mt-1 flex flex-wrap gap-2 text-sm">
                          {item.color && <span>{{ ar:'اللون', en:'Color', tr:'Renk' }[language]}: {item.color}</span>}
                          {item.size && <span>{{ ar:'السعة / المقاس', en:'Capacity / size', tr:'Kapasite / beden' }[language]}: {item.size}</span>}
                          <strong>× {item.quantity}</strong>
                        </div>
                      </td>
                      <td className="py-4 text-xs font-mono text-gray-400">
                        {item.variant || L.base}
                      </td>
                      <td className="py-4 text-center text-sm font-medium">{item.quantity}</td>
                      <td className="py-4 text-end text-sm font-medium">{formatPrice(item.price * item.quantity)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            <div className="mt-6 border-t pt-6 flex flex-col items-end w-full space-y-2 text-sm">
              <div className="flex justify-between w-64 text-gray-600">
                <span>{uiText.subtotal}</span>
                <span>{formatPrice(order.subtotal ?? (order.total - (order.shippingCost || 0)))}</span>
              </div>
              <div className="flex justify-between w-64 text-gray-600">
                <span>{L.shipping}</span>
                <span>{formatPrice(order.shippingCost || 0)}</span>
              </div>
              <div className="flex justify-between w-64 text-xl font-medium text-black pt-2 border-t">
                <span>{uiText.grandTotal}</span>
                <span>{formatPrice(order.total)}</span>
              </div>
            </div>
          </div>
          
        </div>

        {/* Right Column: Information Cards */}
        <div className="space-y-6">
          
          <div className="bg-white border border-gray-200 rounded p-6 shadow-sm print:border-black print:shadow-none">
            <h2 className="text-sm font-bold uppercase tracking-wider text-gray-500 mb-4 border-b pb-2">{uiText.statusTracking}</h2>
            
            <div className="mb-4">
              <p className="text-xs text-gray-400 uppercase mb-1">{uiText.fulfillmentState}</p>
              <select 
                 value={order.status}
                 onChange={(e) => handleStatusChange(e.target.value)}
                 className="w-full border border-gray-300 p-2 text-sm font-medium uppercase tracking-wide bg-gray-50 print:appearance-none print:border-none print:bg-white"
              >
                 {Object.entries(statusLabels)
                   // Same rules as the server (services/orderService.js): only the current status and its next steps.
                   .filter(([value]) => value === order.status || (NEXT_STATUS[order.status] || []).includes(value) || (value === 'cancelled' && order.status === 'delivered' && order.salesChannel === 'pos'))
                   .map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </div>
            
            <div className="mb-2 border-t pt-4">
              <p className="text-xs text-gray-400 uppercase mb-1">{uiText.paymentState}</p>
              <div className="flex flex-col gap-2">
                 <div className="flex items-center gap-2">
                   <span className={`px-2 py-1 rounded text-xs font-bold tracking-wide uppercase ${order.payment?.status === 'paid' ? 'bg-green-100 text-green-800' : 'bg-red-50 text-red-800'}`}>
                      {L.pay[order.payment?.status] || order.payment?.status}
                   </span>
                   <span className="text-xs text-gray-500 font-mono uppercase bg-gray-50 px-2 py-1 border border-gray-200 rounded">
                      {L.method[order.payment?.method] || order.payment?.method}
                   </span>
                 </div>
                 {(order.receiptUrl || order.payment?.receiptImage) && (
                   <div className="mt-2">
                     <p className="text-xs text-gray-400 uppercase mb-1">{L.receipt}</p>
                     <a href={resolveAssetUrl(order.receiptUrl || order.payment?.receiptImage)} target="_blank" rel="noreferrer">{{ar:'عرض الإيصال المحفوظ',tr:'Arşiv dekontu',en:'View archived receipt'}[language]}</a>
                     <p className="text-[10px] text-gray-400 mt-1">{uiText.enlargeHint}</p>
                   </div>
                 )}
              </div>
            </div>
            
            <div className="mt-6 border-t pt-4">
               <div className="flex justify-between items-center mb-1">
                 <p className="text-xs text-gray-400 uppercase">{uiText.trackingToken}</p>
                 <button onClick={updateTracking} className="text-[10px] text-blue-600 font-bold hover:underline print:hidden">{L.editTracking}</button>
               </div>
               <p className="text-sm font-mono text-black font-medium break-all bg-gray-50 p-2 border rounded">
                 {order.trackingNumber || uiText.unassignedSequence}
               </p>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded p-6 shadow-sm print:border-black print:shadow-none">
            <h2 className="text-sm font-bold uppercase tracking-wider text-gray-500 mb-4 border-b pb-2">{uiText.customerProfile}</h2>
            <div className="space-y-3 text-sm">
              <div>
                <p className="text-xs text-gray-400 uppercase">{L.accountId}</p>
                <p className="font-mono text-black">{order.user?._id || L.guestOrder}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 uppercase">{L.name}</p>
                <p className="font-medium text-black capitalize">{order.user?.name || order.shippingAddress?.fullName || uiText.guestCustomer}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 uppercase">{L.email}</p>
                {(order.user?.email || order.shippingAddress?.email) ? (
                  <a href={`mailto:${order.user?.email || order.shippingAddress?.email}`} className="text-blue-600 hover:underline">{order.user?.email || order.shippingAddress?.email}</a>
                ) : (
                  <span className="text-gray-500">{uiText.noEmail}</span>
                )}
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded p-6 shadow-sm print:border-black print:shadow-none">
            <div className="mb-4 flex items-center justify-between gap-3 border-b pb-2">
              <h2 className="text-sm font-bold uppercase tracking-wider text-gray-500">{uiText.shippingDestination}</h2>
              <button onClick={printShippingLabel} className="print:hidden rounded-full border border-[#8fb0d8] bg-gradient-to-r from-[#0c1a30] via-[#0F2A4D] to-[#1d4f8f] px-4 py-2 text-[11px] font-bold uppercase tracking-[0.25em] text-[#eef3f9] shadow-[0_10px_26px_rgba(15,42,77,0.15)] transition-all duration-300 hover:-translate-y-0.5">
                {uiText.printAddress}
              </button>
            </div>
            <address className="not-italic text-sm text-black leading-relaxed">
              {order.shippingAddress?.fullName && <>{order.shippingAddress.fullName}<br /></>}
              {order.shippingAddress?.phone && <>{order.shippingAddress.phone}<br /></>}
              {order.shippingAddress?.street}<br />
              {order.shippingAddress?.city}{order.shippingAddress?.state ? `, ${order.shippingAddress.state}` : ''} {order.shippingAddress?.zipCode}<br />
              {order.shippingAddress?.country}
            </address>
          </div>

        </div>
      </div>
    </div>
  );
};

export default OrderDetails;
