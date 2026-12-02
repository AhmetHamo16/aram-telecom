// Admin-facing labels for order status, payment status and payment method.
const STATUS = {
  ar: {
    pending_payment: 'بانتظار الدفع', pending: 'جديد', confirmed: 'مؤكد', processing: 'قيد التجهيز',
    out_for_delivery: 'خرج للتوصيل', shipped: 'تم الشحن', delivered: 'تم التسليم', cancelled: 'ملغي', returned: 'مرتجع',
  },
  en: {
    pending_payment: 'Awaiting payment', pending: 'New', confirmed: 'Confirmed', processing: 'Preparing',
    out_for_delivery: 'Out for delivery', shipped: 'Shipped', delivered: 'Delivered', cancelled: 'Cancelled', returned: 'Returned',
  },
  tr: {
    pending_payment: 'Ödeme bekleniyor', pending: 'Yeni', confirmed: 'Onaylandı', processing: 'Hazırlanıyor',
    out_for_delivery: 'Dağıtımda', shipped: 'Kargoda', delivered: 'Teslim edildi', cancelled: 'İptal', returned: 'İade',
  },
};

const PAYMENT_STATUS = {
  ar: { pending_payment: 'بانتظار الدفع', pending: 'غير مدفوع', paid: 'مدفوع', failed: 'فشل الدفع', refunded: 'مسترد' },
  en: { pending_payment: 'Awaiting payment', pending: 'Unpaid', paid: 'Paid', failed: 'Failed', refunded: 'Refunded' },
  tr: { pending_payment: 'Ödeme bekleniyor', pending: 'Ödenmedi', paid: 'Ödendi', failed: 'Başarısız', refunded: 'İade edildi' },
};

const PAYMENT_METHOD = {
  ar: { cod: 'الدفع عند الاستلام', iban: 'تحويل بنكي', cash: 'نقدًا', card: 'بطاقة', mixed: 'مختلط' },
  en: { cod: 'Cash on delivery', iban: 'Bank transfer', cash: 'Cash', card: 'Card', mixed: 'Mixed' },
  tr: { cod: 'Kapıda ödeme', iban: 'Havale/EFT', cash: 'Nakit', card: 'Kart', mixed: 'Karma' },
};

const pick = (table, language, key) => (table[language] || table.en)[key] || table.en[key] || key || '—';

export const orderStatusLabel = (status, language) => pick(STATUS, language, status);
export const paymentStatusLabel = (status, language) => pick(PAYMENT_STATUS, language, status);
export const paymentMethodLabel = (method, language) => pick(PAYMENT_METHOD, language, method);

// Short human order number: the invoice number when present, otherwise the last 6 characters of the id.
export const orderNumber = (order) =>
  order?.invoiceNumber || (order?._id ? `#${String(order._id).slice(-6).toUpperCase()}` : '—');
