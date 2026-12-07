// Turns backend error codes (e.g. OUT_OF_STOCK, COUPON_EXPIRED) into readable messages.
const MESSAGES = {
  INVENTORY_REQUIRES_REVIEW: { ar: 'تعذّر إرجاع البضاعة إلى المخزون. راجع المنتج ثم حاول مجددًا.', en: 'The items could not be returned to stock. Check the product and try again.', tr: 'Ürünler stoğa geri eklenemedi. Ürünü kontrol edip tekrar deneyin.' },
  ORDER_NOT_FOUND: { ar: 'هذا الطلب غير موجود.', en: 'This order was not found.', tr: 'Sipariş bulunamadı.' },
  FORBIDDEN: { ar: 'لا تملك صلاحية لهذا الإجراء.', en: 'You do not have permission for this action.', tr: 'Bu işlem için yetkiniz yok.' },
  DISCOUNT_REASON_REQUIRED: { ar: 'اكتب سبب الخصم قبل إتمام البيع.', en: 'Enter a reason for the discount before completing the sale.', tr: 'Satışı tamamlamadan önce indirim nedenini yazın.' },
  DISCOUNT_LIMIT: { ar: 'الخصم أكبر من الحد المسموح للكاشير. يمكن للأدمن تغييره من الإعدادات.', en: 'The discount is above the cashier limit. The admin can change it in settings.', tr: 'İndirim kasiyer sınırını aşıyor. Yönetici ayarlardan değiştirebilir.' },
  SPLIT_TOTAL_MISMATCH: { ar: 'مجموع النقد والبطاقة يجب أن يساوي إجمالي البيع.', en: 'Cash and card must add up to the sale total.', tr: 'Nakit ve kart toplamı satış tutarına eşit olmalı.' },
  IDEMPOTENCY_CONFLICT: { ar: 'هذه العملية أُرسلت من قبل ببيانات مختلفة. حدّث الصفحة وحاول مجددًا.', en: 'This request was already sent with different details. Refresh and try again.', tr: 'Bu işlem farklı bilgilerle zaten gönderildi. Sayfayı yenileyip tekrar deneyin.' },
  ROLLBACK_REQUIRES_REVIEW: { ar: 'حدث خطأ أثناء العملية. راجع المخزون والطلب قبل المتابعة.', en: 'Something went wrong mid-way. Check the stock and order before continuing.', tr: 'İşlem sırasında hata oluştu. Devam etmeden önce stok ve siparişi kontrol edin.' },
  OUT_OF_STOCK: {
    ar: 'أحد المنتجات في السلة لم يعد متوفرًا بالكمية المطلوبة.',
    en: 'One of the items in your cart is no longer available in that quantity.',
    tr: 'Sepetinizdeki bir ürün bu adette artık mevcut değil.',
  },
  PRODUCT_UNAVAILABLE: {
    ar: 'أحد المنتجات في السلة لم يعد متاحًا للبيع.',
    en: 'One of the products in your cart is no longer available.',
    tr: 'Sepetinizdeki bir ürün artık satışta değil.',
  },
  VARIANT_UNAVAILABLE: {
    ar: 'اللون أو السعة المختارة لم تعد متوفرة.',
    en: 'The selected colour or capacity is no longer available.',
    tr: 'Seçilen renk veya kapasite artık mevcut değil.',
  },
  PRICE_CHANGED: {
    ar: 'تغيّر سعر أحد المنتجات. يرجى مراجعة السلة والمحاولة مجددًا.',
    en: 'A price has changed. Please review your cart and try again.',
    tr: 'Bir ürünün fiyatı değişti. Lütfen sepetinizi kontrol edip tekrar deneyin.',
  },
  INVALID_CATALOG_PRICE: {
    ar: 'تعذّر حساب سعر أحد المنتجات. يرجى التواصل معنا.',
    en: 'We could not price one of the items. Please contact us.',
    tr: 'Bir ürünün fiyatı hesaplanamadı. Lütfen bizimle iletişime geçin.',
  },
  INVALID_QUANTITY: {
    ar: 'الكمية المطلوبة غير صالحة.',
    en: 'The requested quantity is not valid.',
    tr: 'İstenen adet geçersiz.',
  },
  INVALID_ORDER: {
    ar: 'بيانات الطلب غير مكتملة. يرجى مراجعة الحقول.',
    en: 'Some order details are missing. Please check the form.',
    tr: 'Sipariş bilgileri eksik. Lütfen formu kontrol edin.',
  },
  INVALID_BARCODE: { ar: 'الباركود يقبل أحرفًا إنجليزية وأرقامًا وشرطة فقط (4 إلى 32 خانة).', en: 'Barcodes may only contain letters, digits and dashes (4-32 characters).', tr: 'Barkod yalnızca harf, rakam ve tire içerebilir (4-32 karakter).' },
  BARCODE_TAKEN: { ar: 'هذا الباركود مستخدم لمنتج أو خيار آخر.', en: 'This barcode is already used by another product or option.', tr: 'Bu barkod başka bir ürün veya seçenekte kullanılıyor.' },
  BARCODE_NOT_FOUND: { ar: 'لا يوجد منتج مطابق لهذا الباركود.', en: 'No product matches this barcode.', tr: 'Bu barkoda ait ürün bulunamadı.' },
  PASSWORD_TOO_SHORT: { ar: 'كلمة المرور يجب أن تكون 10 أحرف على الأقل.', en: 'The password must be at least 10 characters.', tr: 'Şifre en az 10 karakter olmalı.' },
  PASSWORD_INCORRECT: { ar: 'كلمة المرور الحالية غير صحيحة.', en: 'The current password is incorrect.', tr: 'Mevcut şifre yanlış.' },
  TOO_MANY_ATTEMPTS: { ar: 'محاولات كثيرة. حاول مرة أخرى بعد 15 دقيقة.', en: 'Too many attempts. Try again in 15 minutes.', tr: 'Çok fazla deneme. 15 dakika sonra tekrar deneyin.' },
  ACCOUNT_BLOCKED: { ar: 'هذا الحساب موقوف. تواصل مع الإدارة.', en: 'This account is blocked. Contact the store admin.', tr: 'Bu hesap engellendi. Yönetici ile iletişime geçin.' },
  INVALID_CREDENTIALS: { ar: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.', en: 'Incorrect email or password.', tr: 'E-posta veya şifre yanlış.' },
  STAFF_ONLY: { ar: 'تسجيل الدخول مخصص للإدارة والكاشير فقط.', en: 'Sign-in is for admin and cashier accounts only.', tr: 'Giriş yalnızca yönetici ve kasiyer hesapları içindir.' },
  COUPON_INVALID: { ar: 'رمز الكوبون غير صحيح.', en: 'Invalid coupon code.', tr: 'Geçersiz kupon kodu.' },
  COUPON_EXPIRED: { ar: 'انتهت صلاحية هذا الكوبون.', en: 'This coupon has expired.', tr: 'Bu kuponun süresi dolmuş.' },
  COUPON_LIMIT_REACHED: {
    ar: 'تم استخدام هذا الكوبون للحد الأقصى.',
    en: 'This coupon has reached its usage limit.',
    tr: 'Bu kupon kullanım sınırına ulaştı.',
  },
  COUPON_MIN_PURCHASE: {
    ar: 'قيمة السلة أقل من الحد الأدنى لاستخدام هذا الكوبون.',
    en: 'Your cart total is below this coupon’s minimum.',
    tr: 'Sepet tutarı bu kuponun alt limitinin altında.',
  },
  COUPON_CONFLICT: {
    ar: 'تعذّر تطبيق الكوبون الآن. حاول مرة أخرى.',
    en: 'The coupon could not be applied right now. Please try again.',
    tr: 'Kupon şu anda uygulanamadı. Lütfen tekrar deneyin.',
  },
  COD_AMOUNT_LIMIT: {
    ar: 'قيمة الطلب تتجاوز الحد المسموح للدفع عند الاستلام. تواصل معنا عبر واتساب لإتمام الطلب.',
    en: 'This order is above the cash-on-delivery limit. Contact us on WhatsApp to complete it.',
    tr: 'Sipariş tutarı kapıda ödeme sınırını aşıyor. Tamamlamak için WhatsApp’tan bize yazın.',
  },
  COD_DAILY_LIMIT: {
    ar: 'تم تجاوز عدد طلبات الدفع عند الاستلام المسموح اليوم. تواصل معنا عبر واتساب.',
    en: 'The daily cash-on-delivery limit has been reached. Please contact us on WhatsApp.',
    tr: 'Günlük kapıda ödeme sınırına ulaşıldı. Lütfen WhatsApp’tan bize yazın.',
  },
  PAYMENT_METHOD_NOT_ALLOWED: {
    ar: 'طريقة الدفع هذه غير متاحة.',
    en: 'This payment method is not available.',
    tr: 'Bu ödeme yöntemi kullanılamıyor.',
  },
  ORDER_CONFLICT: {
    ar: 'تم تعديل الطلب في نفس الوقت. حدّث الصفحة وحاول مجددًا.',
    en: 'The order was changed at the same time. Refresh and try again.',
    tr: 'Sipariş aynı anda değiştirildi. Sayfayı yenileyip tekrar deneyin.',
  },
  OPEN_SHIFT_REQUIRED: {
    ar: 'يجب فتح وردية قبل البيع.',
    en: 'Open a shift before selling.',
    tr: 'Satıştan önce vardiya açın.',
  },
  INVALID_TRANSITION: {
    ar: 'لا يمكن نقل الطلب إلى هذه الحالة.',
    en: 'The order cannot move to that status.',
    tr: 'Sipariş bu duruma geçirilemez.',
  },
};

/**
 * Returns a translated message for an axios error from the API.
 * Falls back to the server's message only when it is a human sentence, then to `fallback`.
 */
export function apiErrorMessage(error, language, fallback) {
  const data = error?.response?.data || {};
  const code = data.code || (/^[A-Z][A-Z_]+$/.test(data.message || '') ? data.message : null);
  const entry = code && MESSAGES[code];
  if (entry) return entry[language] || entry.en;
  if (data.message && !/^[A-Z][A-Z_]+$/.test(data.message)) return data.message;
  return fallback;
}
