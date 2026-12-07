import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { productService } from '../../services/productService';
import { orderService } from '../../services/orderService';
import { settingsService } from '../../services/settingsService';
import useCurrencyStore from '../../store/useCurrencyStore';
import useLangStore from '../../store/useLangStore';
import useAuthStore from '../../store/authStore';
import { resolveAssetUrl } from '../../utils/assets';
import { apiErrorMessage } from '../../utils/apiErrors';
import { escapeHtml } from '../../utils/escapeHtml';
import { isValidBarcode, normalizeBarcode } from '../../utils/barcode';
import api from '../../services/api';

const uiMap = {
  en: {
    eyebrow: 'ARAM In-Store Sales',
    title: 'Cashier Point Of Sale',
    subtitle: 'Fast in-store selling with live stock control for phones, consoles and accessories.',
    search: 'Search by name, SKU, or barcode',
    searchAction: 'Search',
    scannerInput: 'Dedicated barcode scanner input',
    scanHint: 'Scan barcode then press Enter',
    focusScanner: 'Focus Barcode',
    focusSearch: 'Focus Search',
    scannerShortcutHint: 'Alt+B for barcode and Alt+S for search',
    monthlyPerformance: 'Monthly Performance',
    monthInvoicesLabel: 'Month Invoices',
    averageInvoice: 'Average Ticket',
    bestSalesDay: 'Best Sales Day',
    noBestDay: 'No standout day yet',
    barcodeMatched: 'Product added from barcode scan.',
    barcodeNotFound: 'No product matched this barcode.',
    addToSale: 'Add To Sale',
    salesToday: 'Today Sales',
    salesMonth: 'Month Sales',
    invoicesToday: 'Invoices Today',
    estimatedProfit: 'Estimated Profit',
    monthlyTarget: 'Monthly Target',
    weeklyTarget: 'Weekly Target',
    achieved: 'Achieved',
    remaining: 'Remaining',
    overTarget: 'Over Target',
    targetProgress: 'Target Progress',
    setTargetFirst: 'Set a target first in admin settings.',
    productLibrary: 'Product Library',
    currentSale: 'Current Sale',
    emptySale: 'No items added yet.',
    clearSale: 'Clear Sale',
    customerDetails: 'Customer Details',
    walkInHint: 'Use this section for walk-in customers and fast in-store checkout.',
    customerName: 'Customer Name',
    customerPhone: 'Customer Phone',
    notes: 'Notes',
    paymentMethod: 'Payment Method',
    cash: 'Cash',
    card: 'Card',
    mixed: 'Mixed',
    discount: 'Discount',
    summary: 'Sale Summary',
    cashPart: 'Cash Portion',
    cardPart: 'Card Portion',
    mixedBalance: 'Balance Check',
    mixedMustMatch: 'Cash and card amounts must exactly match the sale total.',
    failLoad: 'Failed to load products.', failSale: 'Could not complete the sale.', failOpenShift: 'Could not open the shift.', failCloseShift: 'Could not close the shift.', failVoid: 'Could not cancel the sale.', failReset: 'Could not reset demo data.',
    subtotal: 'Subtotal',
    pieces: 'Pieces',
    total: 'Total',
    completeSale: 'Complete Sale',
    completeAndPrint: 'Complete & Print',
    processing: 'Processing Sale...',
    lowStock: 'Low Stock',
    topProducts: 'Top Products',
    recentSales: 'Recent Sales',
    bestDay: 'Best Day',
    invoice: 'Invoice',
    stock: 'Stock',
    lastSale: 'Last Sale',
    printReceipt: 'Print Receipt',
    noRecentSales: 'No recent POS sales yet.',
    noLowStock: 'Everything looks healthy in stock right now.',
    noTopProducts: 'Top products will appear after sales are recorded.',
    saleCompleted: 'POS sale completed successfully.',
    saleSuccess: 'Sale completed. Invoice {invoice}, total {total}.',
    missingItems: 'Add at least one product before completing the sale.',
    printedOn: 'Printed on',
    barcode: 'Barcode',
    qty: 'Qty',
    remove: 'Remove',
    saleReceipt: 'Sale Receipt',
    cashier: 'Cashier',
    customer: 'Customer',
    thankYou: 'Thank you for shopping with ARAM.',
    ready: 'Ready',
    fewLeft: 'Only a few left',
    outOfStock: 'Out of stock',
    noProducts: 'No products matched your search.',
    completeSaleDisabledShift: 'Open a cashier shift first to complete the sale.',
    completeSaleDisabledItems: 'Add at least one product to activate the sale button.',
    shiftControl: 'Shift Control',
    openShift: 'Open Shift',
    closeShift: 'Close Shift',
    activeShift: 'Active Shift',
    noShift: 'No shift is open yet.',
    openingFloat: 'Opening Float',
    expectedCash: 'Expected Cash',
    expectedCard: 'Expected Card',
    actualCash: 'Actual Cash Counted',
    actualCard: 'Actual Card Counted',
    variance: 'Variance',
    shiftOpened: 'Shift opened successfully.',
    shiftClosed: 'Shift closed successfully.',
    shiftNotes: 'Shift Notes',
    shiftStartedAt: 'Started At',
    shiftStatus: 'Shift Status',
    recentShiftClosed: 'Last closed shift',
    closedAt: 'Closed At',
    shiftRequired: 'Open a cashier shift before recording sales.',
    salesLogToday: 'Today Sales Log',
    cashSales: 'Cash Sales',
    cardSales: 'Card Sales',
    mixedSales: 'Mixed Sales',
    paymentBadgeCash: 'Cash',
    paymentBadgeCard: 'Card',
    paymentBadgeMixed: 'Mixed',
    voidSale: 'Void Sale',
    voidReason: 'Void Reason',
    saleVoided: 'POS sale voided successfully.',
    walkInCustomer: 'Walk-in Customer',
    clearCustomer: 'Clear Customer',
    shiftOpenState: 'Shift open',
    shiftIdleState: 'No shift',
    openShiftNow: 'Open Shift Now',
    resetDemo: 'Reset Demo Data',
    resetDemoHint: 'Clear test orders, views, targets, and shift logs.',
    resetDemoConfirm: 'This will erase all experimental orders, visits, targets, and cashier shift logs. Continue?',
    resetDemoSuccess: 'Demo data was reset successfully.'
  },
  ar: {
    eyebrow: 'مبيعات المتجر ونقطة البيع',
    title: 'واجهة بيع الكاشير',
    subtitle: 'بيع أسرع، متابعة أوضح، وتحكم أدق بالمبيعات اليومية داخل المتجر.',
    search: 'ابحث بالاسم أو SKU أو الباركود',
    searchAction: 'بحث',
    scannerInput: 'حقل ماسح الباركود',
    scanHint: 'امسح الباركود ثم اضغط Enter',
    focusScanner: 'تركيز السكانر',
    focusSearch: 'تركيز البحث',
    scannerShortcutHint: 'الاختصار Alt+B للسكانر و Alt+S للبحث',
    monthlyPerformance: 'الأداء الشهري',
    monthInvoicesLabel: 'فواتير الشهر',
    averageInvoice: 'متوسط الفاتورة',
    bestSalesDay: 'أفضل يوم مبيعات',
    noBestDay: 'لا يوجد يوم بارز بعد',
    barcodeMatched: 'تمت إضافة المنتج عبر الباركود.',
    barcodeNotFound: 'لا يوجد منتج مطابق لهذا الباركود.',
    addToSale: 'إضافة للبيع',
    salesToday: 'مبيعات اليوم',
    salesMonth: 'مبيعات الشهر',
    invoicesToday: 'فواتير اليوم',
    estimatedProfit: 'الربح التقديري',
    monthlyTarget: 'الهدف الشهري',
    weeklyTarget: 'الهدف الأسبوعي',
    achieved: 'المحقق',
    remaining: 'المتبقي',
    overTarget: 'فوق الهدف',
    targetProgress: 'نسبة التقدم',
    setTargetFirst: 'يرجى تحديد الهدف من إعدادات الأدمن أولًا.',
    productLibrary: 'مكتبة المنتجات',
    currentSale: 'البيع الحالي',
    emptySale: 'لا يوجد منتج في سلة البيع.',
    clearSale: 'تفريغ البيع',
    customerDetails: 'بيانات العميل',
    walkInHint: 'استخدم هذا القسم لعملاء المتجر المباشرين ولإنهاء البيع بسرعة.',
    customerName: 'اسم العميل',
    customerPhone: 'هاتف العميل',
    notes: 'ملاحظات',
    paymentMethod: 'طريقة الدفع',
    cash: 'نقدًا',
    card: 'بطاقة',
    mixed: 'مختلط',
    discount: 'خصم',
    summary: 'ملخص البيع',
    cashPart: 'الجزء النقدي',
    cardPart: 'الجزء البطاقي',
    mixedBalance: 'مطابقة المبلغ',
    mixedMustMatch: 'يجب أن يساوي مجموع النقد والبطاقة إجمالي قيمة البيع تمامًا.',
    failLoad: 'تعذّر تحميل المنتجات.', failSale: 'تعذّر إتمام البيع.', failOpenShift: 'تعذّر فتح الوردية.', failCloseShift: 'تعذّر إغلاق الوردية.', failVoid: 'تعذّر إلغاء البيع.', failReset: 'تعذّر تصفير بيانات التجربة.',
    subtotal: 'الإجمالي الفرعي',
    pieces: 'عدد القطع',
    total: 'الإجمالي',
    completeSale: 'إتمام البيع',
    completeAndPrint: 'إتمام البيع والطباعة',
    processing: 'جاري تجهيز عملية البيع...',
    lowStock: 'المخزون المنخفض',
    topProducts: 'المنتجات الأكثر مبيعًا',
    recentSales: 'آخر المبيعات',
    bestDay: 'أفضل يوم',
    invoice: 'رقم الفاتورة',
    stock: 'المخزون',
    lastSale: 'آخر عملية بيع',
    printReceipt: 'طباعة الإيصال',
    noRecentSales: 'لا توجد مبيعات POS حديثة حتى الآن.',
    noLowStock: 'لا توجد منتجات منخفضة المخزون حاليًا.',
    noTopProducts: 'لا توجد بيانات كافية لأكثر المنتجات مبيعًا بعد.',
    saleCompleted: 'تمت عملية البيع بنجاح.',
    saleSuccess: 'تم البيع بنجاح. رقم الفاتورة {invoice} بإجمالي {total}.',
    missingItems: 'يرجى إضافة منتج واحد على الأقل قبل إتمام البيع.',
    printedOn: 'تاريخ الطباعة',
    barcode: 'الباركود',
    qty: 'الكمية',
    remove: 'حذف',
    saleReceipt: 'إيصال البيع',
    cashier: 'الكاشير',
    customer: 'العميل',
    thankYou: 'شكرًا لتسوقك من آرام.',
    ready: 'جاهز',
    fewLeft: 'بقي عدد قليل',
    outOfStock: 'غير متوفر',
    noProducts: 'لا توجد منتجات متاحة حاليًا.',
    completeSaleDisabledShift: 'لا يمكن إتمام البيع قبل فتح الوردية.',
    completeSaleDisabledItems: 'لا يمكن إتمام البيع قبل إضافة منتجات.',
    shiftControl: 'إدارة الوردية',
    openShift: 'فتح الوردية',
    closeShift: 'إغلاق الوردية',
    activeShift: 'الوردية النشطة',
    noShift: 'لا توجد وردية مفتوحة الآن.',
    openingFloat: 'رصيد بداية الوردية',
    expectedCash: 'النقد المتوقع',
    expectedCard: 'البطاقات المتوقعة',
    actualCash: 'النقد الفعلي',
    actualCard: 'البطاقات الفعلية',
    variance: 'الفارق',
    shiftOpened: 'تم فتح الوردية بنجاح.',
    shiftClosed: 'تم إغلاق الوردية بنجاح.',
    shiftNotes: 'ملاحظات الوردية',
    shiftStartedAt: 'بدأت في',
    shiftStatus: 'حالة الوردية',
    recentShiftClosed: 'آخر وردية مغلقة',
    closedAt: 'أغلقت في',
    shiftRequired: 'يجب فتح وردية قبل تسجيل أي عملية بيع.',
    salesLogToday: 'سجل مبيعات اليوم',
    cashSales: 'المبيعات النقدية',
    cardSales: 'مبيعات البطاقات',
    mixedSales: 'المبيعات المختلطة',
    paymentBadgeCash: 'نقد',
    paymentBadgeCard: 'بطاقة',
    paymentBadgeMixed: 'مختلط',
    voidSale: 'إلغاء البيع',
    voidReason: 'سبب الإلغاء',
    saleVoided: 'تم إلغاء عملية البيع بنجاح.',
    walkInCustomer: 'عميل مباشر',
    clearCustomer: 'تفريغ بيانات العميل',
    shiftOpenState: 'وردية مفتوحة',
    shiftIdleState: 'لا توجد وردية',
    openShiftNow: 'فتح الوردية الآن',
    resetDemo: 'تصفير بيانات التجربة',
    resetDemoHint: 'يمسح الطلبات التجريبية والمشاهدات والأهداف وسجل الورديات.',
    resetDemoConfirm: 'سيتم حذف جميع الطلبات التجريبية والمشاهدات والأهداف وسجل الورديات. هل تريد المتابعة؟',
    resetDemoSuccess: 'تم تصفير بيانات التجربة بنجاح.'
  },
  tr: {
    eyebrow: 'ARAM Mağaza Satışları',
    title: 'Kasiyer Satış Ekranı',
    subtitle: 'Telefon, konsol ve aksesuarlar için canlı stok kontrollü hızlı mağaza satışı.',
    search: 'Ad, SKU veya barkod ile ara',
    searchAction: 'Ara',
    scannerInput: 'Barkod tarayıcı alanı',
    scanHint: 'Barkodu okut ve Enter tuşuna bas',
    focusScanner: 'Barkodu Hazırla',
    focusSearch: 'Aramaya odaklan',
    scannerShortcutHint: 'Barkod için Alt+B, arama için Alt+S',
    monthlyPerformance: 'Aylık Performans',
    monthInvoicesLabel: 'Aylık Fiş',
    averageInvoice: 'Ortalama Fiş',
    bestSalesDay: 'En İyi Satış Günü',
    noBestDay: 'Henüz belirgin bir gün yok',
    barcodeMatched: 'Ürün barkod ile sepete eklendi.',
    barcodeNotFound: 'Bu barkoda ait ürün bulunamadı.',
    addToSale: 'Satışa Ekle',
    salesToday: 'Bugünkü Satış',
    salesMonth: 'Aylık Satış',
    invoicesToday: 'Bugünkü Fiş',
    estimatedProfit: 'Tahmini Kâr',
    monthlyTarget: 'Aylık Hedef',
    weeklyTarget: 'Haftalık Hedef',
    achieved: 'Ulaşılan',
    remaining: 'Kalan',
    overTarget: 'Hedef Üstü',
    targetProgress: 'Hedef İlerlemesi',
    setTargetFirst: 'Hedefi önce admin ayarlarından belirleyin.',
    productLibrary: 'Ürün Kütüphanesi',
    currentSale: 'Aktif Satış',
    emptySale: 'Henüz ürün eklenmedi.',
    clearSale: 'Satışı Temizle',
    customerDetails: 'Müşteri Bilgileri',
    walkInHint: 'Mağazaya gelen müşteriler için bu alanı kullan ve hızlı ödeme al.',
    customerName: 'Müşteri Adı',
    customerPhone: 'Müşteri Telefonu',
    notes: 'Notlar',
    paymentMethod: 'Ödeme Yöntemi',
    cash: 'Nakit',
    card: 'Kart',
    mixed: 'Karma',
    discount: 'İndirim',
    summary: 'Satış Özeti',
    cashPart: 'Nakit Kısmı',
    cardPart: 'Kart Kısmı',
    mixedBalance: 'Tutar Kontrolü',
    mixedMustMatch: 'Nakit ve kart toplamı satış tutarına tam olarak eşit olmalıdır.',
    failLoad: 'Ürünler yüklenemedi.', failSale: 'Satış tamamlanamadı.', failOpenShift: 'Vardiya açılamadı.', failCloseShift: 'Vardiya kapatılamadı.', failVoid: 'Satış iptal edilemedi.', failReset: 'Demo verileri sıfırlanamadı.',
    subtotal: 'Ara Toplam',
    pieces: 'Parça',
    total: 'Toplam',
    completeSale: 'Satışı Tamamla',
    completeAndPrint: 'Satışı Tamamla ve Yazdır',
    processing: 'Satış Hazırlanıyor...',
    lowStock: 'Düşük Stok',
    topProducts: 'En Çok Satanlar',
    recentSales: 'Son Satışlar',
    bestDay: 'En İyi Gün',
    invoice: 'Fatura No',
    stock: 'Stok',
    lastSale: 'Son Satış',
    printReceipt: 'Fiş Yazdır',
    noRecentSales: 'Henüz POS satışı yok.',
    noLowStock: 'Stok tarafında kritik ürün yok.',
    noTopProducts: 'Satışlar geldikçe en çok satanlar burada görünecek.',
    saleCompleted: 'POS satışı başarıyla kaydedildi.',
    saleSuccess: 'Satış tamamlandı. Fatura {invoice}, toplam {total}.',
    missingItems: 'Satışı tamamlamadan önce en az bir ürün ekle.',
    printedOn: 'Yazdırma Tarihi',
    barcode: 'Barkod',
    qty: 'Adet',
    remove: 'Sil',
    saleReceipt: 'Satış Fişi',
    cashier: 'Kasiyer',
    customer: 'Müşteri',
    thankYou: 'ARAM\'ı tercih ettiğiniz için teşekkür ederiz.',
    ready: 'Hazır',
    fewLeft: 'Az kaldı',
    outOfStock: 'Stokta yok',
    noProducts: 'Aramanıza uygun ürün bulunamadı.',
    completeSaleDisabledShift: 'Satışı tamamlamak için önce vardiya aç.',
    completeSaleDisabledItems: 'Butonu etkinleştirmek için en az bir ürün ekle.',
    shiftControl: 'Vardiya Kontrolü',
    openShift: 'Vardiya Aç',
    closeShift: 'Vardiyayı Kapat',
    activeShift: 'Aktif Vardiya',
    noShift: 'Henüz açık vardiya yok.',
    openingFloat: 'Açılış Kasası',
    expectedCash: 'Beklenen Nakit',
    expectedCard: 'Beklenen Kart',
    actualCash: 'Sayılan Nakit',
    actualCard: 'Sayılan Kart',
    variance: 'Fark',
    shiftOpened: 'Vardiya başarıyla açıldı.',
    shiftClosed: 'Vardiya başarıyla kapatıldı.',
    shiftNotes: 'Vardiya Notları',
    shiftStartedAt: 'Başlangıç',
    shiftStatus: 'Vardiya Durumu',
    recentShiftClosed: 'Son kapanan vardiya',
    closedAt: 'Kapanış',
    shiftRequired: 'Satış kaydetmeden önce vardiya aç.',
    salesLogToday: 'Bugünkü Satış Kaydı',
    cashSales: 'Nakit Satış',
    cardSales: 'Kart Satış',
    mixedSales: 'Karma Satış',
    paymentBadgeCash: 'Nakit',
    paymentBadgeCard: 'Kart',
    paymentBadgeMixed: 'Karma',
    voidSale: 'Satışı İptal Et',
    voidReason: 'İptal Nedeni',
    saleVoided: 'POS satışı başarıyla iptal edildi.',
    walkInCustomer: 'Doğrudan Müşteri',
    clearCustomer: 'Müşteriyi Temizle',
    shiftOpenState: 'Vardiya açık',
    shiftIdleState: 'Vardiya yok',
    openShiftNow: 'Vardiyayı Şimdi Aç',
    resetDemo: 'Demo Verilerini Sıfırla',
    resetDemoHint: 'Test siparişlerini, ziyaretleri, hedefleri ve vardiya kayıtlarını temizler.',
    resetDemoConfirm: 'Tüm deneme siparişleri, ziyaretler, hedefler ve vardiya kayıtları silinecek. Devam edilsin mi?',
    resetDemoSuccess: 'Demo verileri başarıyla sıfırlandı.'
  }
};

const resolveImageUrl = (value) => resolveAssetUrl(value, '/placeholder.svg');

// Same rule as the server (services/orderService): a sale price of 0, or one above the
// normal price, means "no discount", never a free item.
const posUnitPrice = (product, variant) => {
  const price = Number(product?.price) || 0;
  const sale = Number(product?.salePrice);
  const base = sale > 0 && sale < price ? sale : price;
  const variantSale = Number(variant?.salePrice);
  return variantSale > 0 ? variantSale : base;
};

const CashierPOS = () => {
  const { language } = useLangStore();
  const ui = uiMap[language] || uiMap.en;
  const formatPrice = useCurrencyStore((state) => state.formatPrice);
  const user = useAuthStore((state) => state.user);
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [activeBrand, setActiveBrand] = useState('all');
  const [scannerCode, setScannerCode] = useState('');
  const [cart, setCart] = useState([]);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [cashPart, setCashPart] = useState('');
  const [cardPart, setCardPart] = useState('');
  const [discountAmount, setDiscountAmount] = useState('0');
  const [reason,setReason] = useState('');
  const [discountType,setDiscountType] = useState('fixed');
  const [chosenVariants,setChosenVariants] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [lastOrder, setLastOrder] = useState(null);
  const [saleSuccessNotice, setSaleSuccessNotice] = useState('');
  const [currentShift, setCurrentShift] = useState(null);
  const [shiftLoading, setShiftLoading] = useState(false);
  const [resettingDemo, setResettingDemo] = useState(false);
  const [openingFloat, setOpeningFloat] = useState('0');
  const [shiftNotes, setShiftNotes] = useState('');
  const [actualCash, setActualCash] = useState('');
  const [actualCard, setActualCard] = useState('');
  const [summary, setSummary] = useState({ today: { totalSales: 0, invoices: 0, pieces: 0, estimatedProfit: 0 }, month: { totalSales: 0, bestDay: null }, topProducts: [], lowProducts: [], recentSales: [] });
  const [monthlySalesTarget, setMonthlySalesTarget] = useState(0);
  const [weeklySalesTarget, setWeeklySalesTarget] = useState(0);
  const receiptWindowRef = useRef(null);
  const searchInputRef = useRef(null);
  const scannerInputRef = useRef(null);

  const getLocalizedValue = useCallback((value) => {
    if (!value) return '';
    if (typeof value === 'string') return value;
    return value[language] || value.en || value.tr || value.ar || '';
  }, [language]);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const response = await productService.getProducts({ limit: 500, status: 'Active', pos: '1' });
      setProducts(response.products || response.data || []);
    } catch (error) {
      toast.error(apiErrorMessage(error, language, ui.failLoad));
    } finally {
      setLoading(false);
    }
  }, [language, ui.failLoad]);

  const loadPosSummary = useCallback(async () => {
    try {
      const response = await orderService.getPosSummary();
      setSummary(response?.data || response || {});
    } catch (error) {
      console.error('Failed to load POS summary', error);
    }
  }, []);

  const loadSettings = useCallback(async () => {
    try {
      const response = await settingsService.getSettings();
      setMonthlySalesTarget(Number(response?.data?.monthlySalesTarget || 0));
      setWeeklySalesTarget(Number(response?.data?.weeklySalesTarget || 0));
    } catch (error) {
      console.error('Failed to load cashier settings', error);
    }
  }, []);

  const loadCurrentShift = useCallback(async () => {
    setShiftLoading(true);
    try {
      const response = await orderService.getCurrentPosShift();
      const shift = response?.data || null;
      setCurrentShift(shift);
      if (shift) {
        setShiftNotes(shift.notes || '');
        setActualCash(String(Math.round(Number(shift.expectedCash || 0) * 100) / 100));
        setActualCard(String(Math.round(Number(shift.expectedCard || 0) * 100) / 100));
      } else {
        setActualCash('');
        setActualCard('');
      }
    } catch (error) {
      console.error('Failed to load current shift', error);
    } finally {
      setShiftLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
    loadPosSummary();
    loadCurrentShift();
    loadSettings();
  }, [loadProducts, loadPosSummary, loadCurrentShift, loadSettings]);

  useEffect(() => {
    const timer = setTimeout(() => scannerInputRef.current?.focus(), 250);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handleShortcuts = (event) => {
      if (!event.altKey) return;
      const key = event.key.toLowerCase();
      if (key === 'b') {
        event.preventDefault();
        scannerInputRef.current?.focus();
      }
      if (key === 's') {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleShortcuts);
    return () => window.removeEventListener('keydown', handleShortcuts);
  }, []);

  const categoryKey = (product) => String(product.category?._id || product.category || 'none');
  const allLabel = { ar: 'الكل', tr: 'Tümü', en: 'All' }[language] || 'All';
  const categoryTabs = useMemo(() => {
    const map = new Map();
    for (const product of products) {
      const id = categoryKey(product);
      const row = map.get(id) || { id, label: getLocalizedValue(product.category?.name) || '—', count: 0 };
      row.count += 1;
      map.set(id, row);
    }
    return [...map.values()].sort((a, b) => b.count - a.count);
  }, [products, getLocalizedValue]);

  const brandOf = (product) => String(product.specs?.brand || product.brand || '').trim();
  const brandTabs = useMemo(() => {
    const pool = activeCategory === 'all' ? products : products.filter((product) => categoryKey(product) === activeCategory);
    const map = new Map();
    for (const product of pool) {
      const brand = brandOf(product);
      if (brand) map.set(brand, (map.get(brand) || 0) + 1);
    }
    return [...map.entries()].sort((a, b) => b[1] - a[1]).map(([id, count]) => ({ id, label: id, count }));
  }, [products, activeCategory]);

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLowerCase();
    const inCategory = products.filter((product) => (activeCategory === 'all' || categoryKey(product) === activeCategory) && (activeBrand === 'all' || brandOf(product) === activeBrand));
    if (!term) return inCategory;
    return inCategory.filter((product) => {
      const localizedName = getLocalizedValue(product.name).toLowerCase();
      const sku = String(product.sku || '').toLowerCase();
      const barcode = String(product.specs?.barcode || '').toLowerCase();
      return localizedName.includes(term) || sku.includes(term) || barcode.includes(term);
    });
  }, [products, search, activeCategory, activeBrand, getLocalizedValue]);

  const totals = useMemo(() => {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const pieces = cart.reduce((sum, item) => sum + item.quantity, 0);
    const discountValue = (Number(discountAmount) || 0) * (discountType === 'percentage' ? subtotal / 100 : 1);
    const appliedDiscount = Math.min(Math.max(discountValue, 0), subtotal);
    const total = Math.max(subtotal - appliedDiscount, 0);
    return { subtotal, pieces, appliedDiscount, total };
  }, [cart, discountAmount,discountType]);

  const monthSales = Number(summary.month?.totalSales || 0);
  const monthInvoices = Number(summary.month?.invoices || 0);
  const monthlyAverageTicket = monthInvoices > 0 ? monthSales / monthInvoices : 0;
  const weeklySales = Number((summary.month?.salesByDay || []).slice(-7).reduce((sum, item) => sum + Number(item.total || item.revenue || 0), 0));
  const targetProgress = monthlySalesTarget > 0 ? (monthSales / monthlySalesTarget) * 100 : 0;
  const progressWidth = Math.min(targetProgress, 100);
  const remainingTarget = Math.max(monthlySalesTarget - monthSales, 0);
  const exceededTarget = Math.max(monthSales - monthlySalesTarget, 0);
  const weeklyProgress = weeklySalesTarget > 0 ? (weeklySales / weeklySalesTarget) * 100 : 0;
  const weeklyProgressWidth = Math.min(weeklyProgress, 100);
  const weeklyRemaining = Math.max(weeklySalesTarget - weeklySales, 0);
  const weeklyExceeded = Math.max(weeklySales - weeklySalesTarget, 0);
  const mixedEnteredTotal = (Number(cashPart || 0) + Number(cardPart || 0));
  const mixedDifference = Number((totals.total - mixedEnteredTotal).toFixed(2));
  const saleDisabledReason = !currentShift
    ? ui.completeSaleDisabledShift
    : !cart.length
      ? ui.completeSaleDisabledItems
      : '';
  const saleButtonDisabled = submitting || !currentShift || !cart.length;

  const getStockTone = (stock) => {
    if (stock <= 0) return { label: ui.outOfStock, className: 'bg-red-50 text-red-700 border border-red-100' };
    if (stock <= 2) return { label: ui.fewLeft, className: 'bg-amber-50 text-amber-700 border border-amber-100' };
    return { label: ui.ready, className: 'bg-emerald-50 text-emerald-700 border border-emerald-100' };
  };

  const addToCart = useCallback((product, scannedVariantId) => {
    const variant = product.variants?.find(v=>v._id===(scannedVariantId || chosenVariants[product._id])) || product.variants?.find(v=>v.stock>0);
    const lineId=variant?product._id+':'+variant._id:product._id;
    const availableStock=Number(variant?.stock ?? product.stock ?? 0);
    if (availableStock <= 0) {
      toast.error(ui.outOfStock);
      return;
    }
    setCart((current) => {
      const existing = current.find((item) => item._id === lineId);
      if (existing) {
        if (existing.quantity >= availableStock) {
          toast.error(ui.fewLeft);
          return current;
        }
        return current.map((item) => item._id === lineId ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [{ _id: lineId, product:product._id, variant:variant?._id, name: getLocalizedValue(product.name)+(variant?' · '+[variant.color, variant.size!=='Standard'?variant.size:''].filter(Boolean).join(' '):''), image: resolveImageUrl(product.images?.[0]), price: posUnitPrice(product, variant), stock: availableStock, sku: product.sku || '', quantity: 1 }, ...current];
    });
  }, [chosenVariants,getLocalizedValue, ui.fewLeft, ui.outOfStock]);

  // Finds a scanned code in the loaded products first, then asks the server (covers the whole catalog).
  const findByCode = useCallback(async (rawCode) => {
    const code = normalizeBarcode(rawCode);
    if (!code) return null;
    const same = (value) => normalizeBarcode(value) === code;
    for (const product of products) {
      const variant = product.variants?.find((v) => same(v.barcode) || same(v.sku));
      if (variant) return { product, variantId: variant._id };
      if (same(product.specs?.barcode) || same(product.sku)) return { product, variantId: null };
    }
    if (!isValidBarcode(code)) return null;
    try {
      const { data } = await api.get(`/products/barcode/${encodeURIComponent(code)}`);
      return data?.data?.product ? data.data : null;
    } catch {
      return null;
    }
  }, [products]);

  const addScanned = useCallback(async (rawCode, { quiet = false } = {}) => {
    const match = await findByCode(rawCode);
    if (!match) {
      if (!quiet) toast.error(ui.barcodeNotFound);
      return false;
    }
    addToCart(match.product, match.variantId);
    toast.success(ui.barcodeMatched);
    return true;
  }, [findByCode, addToCart, ui.barcodeNotFound, ui.barcodeMatched]);

  const handleSearchKeyDown = async (event) => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    if (await addScanned(search, { quiet: true })) setSearch('');
  };

  const handleScannerKeyDown = async (event) => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    const code = scannerCode;
    setScannerCode('');
    await addScanned(code);
  };

  const updateQuantity = useCallback((productId, nextQuantity) => {
    setCart((current) => current.flatMap((item) => {
      if (item._id !== productId) return [item];
      if (nextQuantity <= 0) return [];
      const clamped = Math.min(nextQuantity, Number(item.stock || nextQuantity));
      return [{ ...item, quantity: clamped }];
    }));
  }, []);

  const clearSale = () => {
    setCart([]);
    setCustomerName('');
    setCustomerPhone('');
    setNotes('');
    setPaymentMethod('cash');
    setCashPart('');
    setCardPart('');
    setDiscountAmount('0');
    setReason('');
  };

  const formatSaleSuccessMessage = useCallback((order) => {
    if (!order) return '';
    const invoiceNumber = order.invoiceNumber || String(order._id || '').slice(-8) || '—';
    const totalAmount = Number(order.total || 0);
    return ui.saleSuccess.replace('{invoice}', invoiceNumber).replace('{total}', formatPrice(totalAmount));
  }, [formatPrice, ui]);

  const printReceipt = useCallback((order) => {
    if (!order) return;
    const receiptLines = (order.items || []).map((item) => `
      <tr><td style="padding:8px 0;border-bottom:1px dashed #c9d6e6;">${escapeHtml(item.name)}</td><td style="padding:8px 0;border-bottom:1px dashed #c9d6e6;text-align:center;">${item.quantity}</td><td style="padding:8px 0;border-bottom:1px dashed #c9d6e6;text-align:right;">${formatPrice(item.price)}</td></tr>
    `).join('');
    const win = receiptWindowRef.current && !receiptWindowRef.current.closed ? receiptWindowRef.current : window.open('', '_blank', 'width=420,height=760');
    if (!win) return;
    receiptWindowRef.current = win;
    win.document.write(`
      <html><head><title>${ui.saleReceipt}</title><style>@page{size:80mm auto;margin:6mm}body{font-family:Arial,sans-serif;color:#0f1f38;width:72mm;margin:0 auto;padding:0}h1{font-size:20px;margin:0 0 4px;text-align:center;letter-spacing:0.25em}.muted{color:#52637d;font-size:11px;text-align:center}.panel{border-top:1px dashed #c9d6e6;padding:12px 0;margin-top:12px}table{width:100%;border-collapse:collapse;margin-top:8px;font-size:12px}.total{font-size:18px;font-weight:700;margin-top:14px;text-align:right}.meta{font-size:12px;line-height:1.8}.footer{margin-top:14px;padding-top:10px;border-top:1px dashed #c9d6e6}</style></head><body><h1>ARAM</h1><div class="muted">TELECOM · Bursa</div><div class="muted">${ui.saleReceipt}</div><div class="panel meta"><div><strong>${ui.invoice}:</strong> ${order.invoiceNumber || String(order._id || '').slice(-8)}</div><div><strong>${ui.customer}:</strong> ${order.shippingAddress?.fullName || customerName || '-'}</div><div><strong>${ui.paymentMethod}:</strong> ${order.paymentMethod}</div><div><strong>${ui.printedOn}:</strong> ${new Date().toLocaleString()}</div></div><div class="panel"><table><thead><tr><th style="text-align:left;padding-bottom:8px;">${ui.productLibrary}</th><th style="text-align:center;padding-bottom:8px;">${ui.qty}</th><th style="text-align:right;padding-bottom:8px;">${ui.total}</th></tr></thead><tbody>${receiptLines}</tbody></table><div class="total">${ui.total}: ${formatPrice(order.total)}</div></div><div class="footer"><p class="muted">${ui.thankYou}</p></div></body></html>
    `);
    win.document.close();
    win.focus();
    win.print();
  }, [customerName, formatPrice, ui]);

  const paymentBadge = (method) => {
    if (method === 'cash') return { label: ui.paymentBadgeCash, className: 'bg-emerald-50 text-emerald-700 border border-emerald-100' };
    if (method === 'card') return { label: ui.paymentBadgeCard, className: 'bg-blue-50 text-blue-700 border border-blue-100' };
    return { label: ui.paymentBadgeMixed, className: 'bg-amber-50 text-amber-700 border border-amber-100' };
  };

  const completeSale = async (shouldPrint = false) => {
    if (!currentShift) {
      toast.error(ui.shiftRequired);
      return;
    }
    if (!cart.length) {
      toast.error(ui.missingItems);
      return;
    }
    if (paymentMethod === 'mixed' && Math.abs(mixedDifference) > 0.01) {
      toast.error(ui.mixedMustMatch);
      return;
    }
    if (Number(discountAmount) > 0 && !reason.trim()) {
      toast.error(apiErrorMessage({ response: { data: { code: 'DISCOUNT_REASON_REQUIRED' } } }, language, ''));
      return;
    }
    setSubmitting(true);
    try {
      const response = await orderService.createPosOrder({
        items: cart.map((item) => ({ product: item.product || item._id, variant:item.variant, quantity: item.quantity })),
        customer: {
          fullName: customerName,
          phone: customerPhone
        },
        notes,
        payment: {
          method: paymentMethod,
          cashAmount: paymentMethod === 'mixed' ? Number(cashPart || 0) : undefined,
          cardAmount: paymentMethod === 'mixed' ? Number(cardPart || 0) : undefined
        },
        discount: Number(discountAmount)>0 ? {type:discountType,value:Number(discountAmount),reason} : undefined
      });
      const createdOrder = response?.data || response;
      setLastOrder(createdOrder);
      setSaleSuccessNotice(formatSaleSuccessMessage(createdOrder));
      clearSale();
      await Promise.all([loadProducts(), loadPosSummary()]);
      await loadCurrentShift();
      if (shouldPrint) {
        printReceipt(createdOrder);
      }
      toast.success(ui.saleCompleted);
    } catch (error) {
      setSaleSuccessNotice('');
      toast.error(apiErrorMessage(error, language, ui.failSale));
    } finally {
      setSubmitting(false);
    }
  };

    const openShift = async () => {
      try {
        setShiftLoading(true);
        const response = await orderService.openPosShift({
          openingFloat: Number(openingFloat || 0),
          notes: shiftNotes
        });
        setCurrentShift(response?.data || null);
        toast.success(response?.reused ? ui.shiftOpenState : ui.shiftOpened);
        await loadCurrentShift();
      } catch (error) {
        toast.error(apiErrorMessage(error, language, ui.failOpenShift));
      } finally {
        setShiftLoading(false);
    }
  };

  const closeShift = async () => {
    try {
      setShiftLoading(true);
      await orderService.closePosShift({
        actualCash: Number(actualCash || 0),
        actualCard: Number(actualCard || 0),
        notes: shiftNotes
      });
      toast.success(ui.shiftClosed);
      setCurrentShift(null);
      setOpeningFloat('0');
      setShiftNotes('');
      setActualCash('');
      setActualCard('');
      await Promise.all([loadCurrentShift(), loadPosSummary()]);
    } catch (error) {
      toast.error(apiErrorMessage(error, language, ui.failCloseShift));
    } finally {
      setShiftLoading(false);
    }
  };

  const voidSale = async (saleId) => {
    const reason = window.prompt(ui.voidReason, '');
    if (reason === null) return;
    try {
      await orderService.voidPosOrder(saleId, reason);
      if (lastOrder?._id === saleId) {
        setLastOrder(null);
      }
      setSaleSuccessNotice('');
      await Promise.all([loadProducts(), loadPosSummary(), loadCurrentShift()]);
      toast.success(ui.saleVoided);
    } catch (error) {
      toast.error(apiErrorMessage(error, language, ui.failVoid));
    }
  };

  const handleResetDemoData = async () => {
    if (!window.confirm(ui.resetDemoConfirm)) return;

    try {
      setResettingDemo(true);
      await orderService.resetDemoData();
      setCart([]);
      setCustomerName('');
      setCustomerPhone('');
      setNotes('');
      setDiscountAmount('0');
      setCashPart('');
      setCardPart('');
      setLastOrder(null);
      setSaleSuccessNotice('');
      setOpeningFloat('0');
      setShiftNotes('');
      setActualCash('');
      setActualCard('');
      await Promise.all([loadProducts(), loadPosSummary(), loadCurrentShift(), loadSettings()]);
      toast.success(ui.resetDemoSuccess);
    } catch (error) {
      toast.error(apiErrorMessage(error, language, ui.failReset));
    } finally {
      setResettingDemo(false);
    }
  };

  return (
    <div className="px-4 py-5 md:px-6 xl:px-8">
      <section className="rounded-[1.5rem] border border-[#dbe3ee] bg-[linear-gradient(135deg,#fbfdff,#eaf0f7)] px-5 py-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.35em] text-[#235397]">{ui.eyebrow}</p>
            <h1 className="mt-1 font-serif text-2xl text-[#0f1f38] md:text-3xl">{ui.title}</h1>
            {import.meta.env.DEV && <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleResetDemoData}
                disabled={resettingDemo}
                className="rounded-full border border-[#c97f74] bg-[#fff5f3] px-5 py-3 text-xs font-bold uppercase tracking-[0.18em] text-[#9b4135] shadow-sm transition hover:bg-[#ffe9e4] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {resettingDemo ? '...' : ui.resetDemo}
              </button>
              <p className="text-xs text-[#5b6f8c]">{ui.resetDemoHint}</p>
            </div>}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className={`rounded-full px-4 py-2 text-xs font-semibold ${currentShift ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-amber-50 text-amber-800 border border-amber-200'}`}>
              {currentShift ? ui.shiftOpenState : ui.shiftIdleState}
            </span>
            <div className="rounded-2xl border border-[#dbe3ee] bg-white px-4 py-2 text-center"><p className="text-[10px] uppercase tracking-[0.2em] text-[#235397]">{ui.salesToday}</p><p className="text-lg font-semibold text-[#0f1f38]">{formatPrice(summary.today?.totalSales || 0)}</p></div>
            <div className="rounded-2xl border border-[#dbe3ee] bg-white px-4 py-2 text-center"><p className="text-[10px] uppercase tracking-[0.2em] text-[#235397]">{ui.invoicesToday}</p><p className="text-lg font-semibold text-[#0f1f38]">{summary.today?.invoices || 0}</p></div>
          </div>
        </div>
      </section>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(360px,1fr)]">
        <section className="flex min-h-0 flex-col rounded-[1.75rem] border border-[#dbe3ee] bg-white p-4 shadow-[0_20px_60px_rgba(15,42,77,0.08)] xl:h-[calc(100vh-11rem)]">
          <div className="grid gap-3 lg:grid-cols-2">
                <div className="rounded-[1.25rem] border border-[#dbe3ee] bg-[linear-gradient(135deg,#f8fbff,#eaf0f7)] p-3">
                  <div className="flex gap-3">
                    <input ref={scannerInputRef} value={scannerCode} onChange={(event) => setScannerCode(event.target.value)} onKeyDown={handleScannerKeyDown} placeholder={ui.scannerInput} className="w-full rounded-2xl border border-[#cfdcec] bg-white px-4 py-3 text-sm font-medium text-[#0f1f38] outline-none placeholder:text-[#8a98ad] focus:border-[#235397]" />
                    <button type="button" onClick={() => scannerInputRef.current?.focus()} className="rounded-2xl bg-[#1d1730] px-4 py-3 text-sm font-semibold text-white hover:bg-[#0f1f38]">{ui.focusScanner}</button>
                  </div>
                  <p className="mt-2 text-xs text-[#5b6f8c]">{ui.scanHint}</p>
                  <p className="mt-1 text-[11px] font-medium text-[#235397]">{ui.scannerShortcutHint}</p>
                </div>
                <div className="flex gap-3">
                  <input ref={searchInputRef} value={search} onChange={(event) => setSearch(event.target.value)} onKeyDown={handleSearchKeyDown} placeholder={ui.search} className="w-full rounded-2xl border border-[#cfdcec] bg-[#f8fbff] px-4 py-3 text-sm text-[#0f1f38] outline-none placeholder:text-[#8a98ad]" />
                  <div className="flex gap-3">
                    <button type="button" onClick={() => setSearch('')} className="rounded-2xl border border-[#cfdcec] px-4 py-3 text-sm font-semibold text-[#52637d] hover:bg-[#f3f7fc]">{ui.searchAction}</button>
                  </div>
                </div>
          </div>

          <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
            {[{ id: 'all', label: allLabel, count: products.length }, ...categoryTabs].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => { setActiveCategory(tab.id); setActiveBrand('all'); }}
                className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition ${activeCategory === tab.id ? 'border-[#1D6FE0] bg-[#1D6FE0] text-white shadow-sm' : 'border-[#cfdcec] bg-[#f8fbff] text-[#0f1f38] hover:border-[#1D6FE0]'}`}
              >
                {tab.label} <span className={`ms-1 text-xs ${activeCategory === tab.id ? 'text-blue-100' : 'text-[#7d90ab]'}`}>{tab.count}</span>
              </button>
            ))}
          </div>

          {brandTabs.length > 1 ? (
            <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
              {[{ id: 'all', label: allLabel }, ...brandTabs].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveBrand(tab.id)}
                  className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${activeBrand === tab.id ? 'bg-[#0f1f38] text-white' : 'bg-[#eef3f9] text-[#33496a] hover:bg-[#dfe8f3]'}`}
                >
                  {tab.label}{tab.count ? <span className="ms-1 opacity-60">{tab.count}</span> : null}
                </button>
              ))}
            </div>
          ) : null}

          <div className="mt-3 min-h-0 flex-1 overflow-y-auto pe-1">
          {loading ? (
            <div className="py-16 text-center text-[#52637d]">...</div>
          ) : filteredProducts.length === 0 ? (
            <div className="py-16 text-center text-[#52637d]">{ui.noProducts}</div>
          ) : (
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 2xl:grid-cols-4">
              {filteredProducts.map((product) => {
                const chosen = product.variants?.find((v) => v._id === chosenVariants[product._id]);
                const stock = chosen ? Number(chosen.stock || 0) : product.variants?.length ? product.variants.reduce((sum, v) => sum + Number(v.stock || 0), 0) : Number(product.stock || 0);
                const tone = getStockTone(stock);
                return (
                  <article key={product._id} className="flex flex-col overflow-hidden rounded-[1.25rem] border border-[#dbe3ee] bg-[#fbfdff] shadow-sm transition hover:border-[#1D6FE0] hover:shadow-md">
                    <button type="button" onClick={() => addToCart(product)} disabled={stock <= 0} className="relative block aspect-[4/3] overflow-hidden bg-[#eaf0f7] disabled:opacity-50" aria-label={ui.addToSale}>
                      <img src={resolveImageUrl(product.images?.[0])} alt={getLocalizedValue(product.name)} className="h-full w-full object-cover" onError={(event) => { event.currentTarget.src = '/placeholder.svg'; }} />
                      <span className={`absolute top-2 start-2 rounded-full px-2 py-0.5 text-[10px] font-semibold ${tone.className}`}>{stock}</span>
                    </button>
                    <div className="flex flex-1 flex-col p-3">
                      <h3 className="line-clamp-2 text-sm font-semibold leading-5 text-[#0f1f38]">{getLocalizedValue(product.name)}</h3>
                      <p className="mt-0.5 truncate text-[10px] uppercase tracking-[0.15em] text-[#7d90ab]">{product.sku || '-'}</p>
                      <p className="mt-2 text-lg font-semibold text-[#0f1f38]">{formatPrice(posUnitPrice(product))}</p>
                      {product.variants?.length > 0 && <select aria-label={ui.addToSale} value={chosenVariants[product._id] || product.variants.find(v=>v.stock>0)?._id || ''} onChange={e=>setChosenVariants({...chosenVariants,[product._id]:e.target.value})} className="mt-2 w-full rounded-lg border border-[#cfdcec] bg-white px-2 py-1.5 text-xs text-[#0f1f38]">{product.variants.map(v=><option key={v._id} value={v._id} disabled={!v.stock}>{[v.color, v.size !== 'Standard' ? v.size : ''].filter(Boolean).join(' · ')} ({v.stock || 0})</option>)}</select>}
                      <button onClick={() => addToCart(product)} disabled={stock <= 0} className="mt-auto w-full rounded-xl bg-[#0f1f38] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#1D6FE0] disabled:cursor-not-allowed disabled:bg-[#9fb0c8]" style={{ marginTop: '0.6rem' }}>{ui.addToSale}</button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
          </div>
        </section>

        <div className="space-y-5 xl:sticky xl:top-4 xl:h-[calc(100vh-11rem)] xl:overflow-y-auto xl:pe-1">
          <section className="rounded-[2rem] border border-[#dbe3ee] bg-white p-5 shadow-[0_20px_60px_rgba(15,42,77,0.08)]">
            <div className="flex items-center justify-between gap-4">
              <div><p className="text-xs uppercase tracking-[0.3em] text-[#235397]">{ui.currentSale}</p><h3 className="mt-2 font-serif text-3xl text-[#0f1f38]">{ui.currentSale}</h3></div>
              <button onClick={clearSale} className="rounded-full border border-[#c9d6e6] px-4 py-2 text-sm font-semibold text-[#0f1f38] hover:bg-[#f3f7fc]">{ui.clearSale}</button>
            </div>
            <div className="mt-5 space-y-4">
              {cart.length === 0 ? (
                <div className="rounded-[1.5rem] border border-dashed border-[#c9d6e6] px-4 py-10 text-center text-[#66799a]">{ui.emptySale}</div>
              ) : (
                cart.map((item) => (
                  <div key={item._id} className="flex gap-4 rounded-[1.5rem] border border-[#e3eaf3] p-4">
                    <img src={item.image} alt={item.name} className="h-20 w-20 rounded-2xl object-cover" onError={(event) => { event.currentTarget.src = '/placeholder.svg'; }} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <div><p className="font-semibold text-[#0f1f38]">{item.name}</p><p className="mt-1 text-xs uppercase tracking-[0.2em] text-[#5b6f8c]">{item.sku || '-'}</p></div>
                        <button onClick={() => updateQuantity(item._id, 0)} className="text-sm font-semibold text-[#b94c4c]">{ui.remove}</button>
                      </div>
                      <div className="mt-4 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-full border border-[#cfdcec] bg-[#f8fbff]"><button onClick={() => updateQuantity(item._id, item.quantity - 1)} className="px-3 py-2 text-lg text-[#0f1f38]">-</button><span className="px-4 text-sm font-semibold text-[#0f1f38]">{item.quantity}</span><button onClick={() => updateQuantity(item._id, item.quantity + 1)} className="px-3 py-2 text-lg text-[#0f1f38]">+</button></div>
                        <p className="text-lg font-semibold text-[#0f1f38]">{formatPrice(item.price * item.quantity)}</p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="rounded-[2rem] border border-[#dbe3ee] bg-[linear-gradient(180deg,#f8fbff,#eaf0f7)] p-5 shadow-[0_20px_60px_rgba(15,42,77,0.08)]">
            <h3 className="text-xs uppercase tracking-[0.3em] text-[#235397]">{ui.customerDetails}</h3>
            <p className="mt-3 text-sm leading-7 text-[#4f6280]">{ui.walkInHint}</p>
            <div className="mt-5 space-y-4">
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => setCustomerName(ui.walkInCustomer)} className="rounded-full border border-[#cfdcec] bg-[#f8fbff] px-4 py-2 text-xs font-semibold text-[#0f1f38] transition hover:bg-[#eaf0f7]">{ui.walkInCustomer}</button>
                <button type="button" onClick={() => { setCustomerName(''); setCustomerPhone(''); setNotes(''); }} className="rounded-full border border-[#cfdcec] bg-white px-4 py-2 text-xs font-semibold text-[#52637d] transition hover:bg-[#f3f7fc]">{ui.clearCustomer}</button>
              </div>
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#0f1f38]">{ui.customerName}</label>
                <input value={customerName} onChange={(event) => setCustomerName(event.target.value)} placeholder={ui.customerName} className="w-full rounded-2xl border border-[#cfdcec] bg-white px-4 py-3 text-sm text-[#0f1f38] outline-none placeholder:text-[#7d90ab] focus:border-[#235397]" />
              </div>
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#0f1f38]">{ui.customerPhone}</label>
                <input value={customerPhone} onChange={(event) => setCustomerPhone(event.target.value)} placeholder={ui.customerPhone} className="w-full rounded-2xl border border-[#cfdcec] bg-white px-4 py-3 text-sm text-[#0f1f38] outline-none placeholder:text-[#7d90ab] focus:border-[#235397]" />
              </div>
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#0f1f38]">{ui.notes}</label>
                <textarea value={notes} onChange={(event) => setNotes(event.target.value)} placeholder={ui.notes} rows={3} className="w-full rounded-2xl border border-[#cfdcec] bg-white px-4 py-3 text-sm text-[#0f1f38] outline-none placeholder:text-[#7d90ab] focus:border-[#235397]" />
              </div>
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#0f1f38]">{ui.paymentMethod}</label>
                <select
                  value={paymentMethod}
                  onChange={(event) => {
                    const nextMethod = event.target.value;
                    setPaymentMethod(nextMethod);
                    if (nextMethod !== 'mixed') {
                      setCashPart('');
                      setCardPart('');
                    } else {
                      setCashPart(String(totals.total || ''));
                      setCardPart('0');
                    }
                  }}
                  className="w-full rounded-2xl border border-[#cfdcec] bg-white px-4 py-3 text-sm text-[#0f1f38] outline-none focus:border-[#235397]"
                >
                  <option value="cash">{ui.cash}</option>
                  <option value="card">{ui.card}</option>
                  <option value="mixed">{ui.mixed}</option>
                </select>
              </div>
              {paymentMethod === 'mixed' ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#0f1f38]">{ui.cashPart}</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={cashPart}
                      onChange={(event) => setCashPart(event.target.value)}
                      className="w-full rounded-2xl border border-[#cfdcec] bg-white px-4 py-3 text-sm text-[#0f1f38] outline-none placeholder:text-[#7d90ab] focus:border-[#235397]"
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#0f1f38]">{ui.cardPart}</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={cardPart}
                      onChange={(event) => setCardPart(event.target.value)}
                      className="w-full rounded-2xl border border-[#cfdcec] bg-white px-4 py-3 text-sm text-[#0f1f38] outline-none placeholder:text-[#7d90ab] focus:border-[#235397]"
                    />
                  </div>
                  <div className="sm:col-span-2 rounded-2xl border border-[#e3eaf3] bg-[#f8fbff] px-4 py-4">
                    <div className="flex items-center justify-between gap-3 text-sm text-[#4f6280]">
                      <span className="font-semibold">{ui.mixedBalance}</span>
                      <span className={`font-semibold ${Math.abs(mixedDifference) <= 0.01 ? 'text-emerald-700' : 'text-red-600'}`}>
                        {formatPrice(mixedDifference)}
                      </span>
                    </div>
                  </div>
                </div>
              ) : null}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#0f1f38]">{ui.discount}</label>
                <select aria-label={ui.discount} value={discountType} onChange={e=>setDiscountType(e.target.value)}><option value="fixed">{ui.discount}</option><option value="percentage">%</option></select>
                <input type="number" min="0" step="0.01" value={discountAmount} onChange={(event) => setDiscountAmount(event.target.value)} placeholder={ui.discount} className="w-full rounded-2xl border border-[#cfdcec] bg-white px-4 py-3 text-sm text-[#0f1f38] outline-none placeholder:text-[#7d90ab] focus:border-[#235397]" />
                {Number(discountAmount)>0 && <input required value={reason} onChange={e=>setReason(e.target.value)} placeholder={{ar:'سبب الخصم',tr:'İndirim nedeni',en:'Discount reason'}[language]}/>} 
              </div>
            </div>
          </section>

          <section className="rounded-[2rem] border border-[#dbe3ee] bg-white p-5 shadow-[0_20px_60px_rgba(15,42,77,0.08)]">
            <h3 className="text-xs uppercase tracking-[0.3em] text-[#235397]">{ui.summary}</h3>
            {saleSuccessNotice ? (
              <div className="mt-4 rounded-[1.25rem] border border-emerald-200 bg-emerald-50 px-4 py-4 text-sm font-semibold text-emerald-900 shadow-sm">
                {saleSuccessNotice}
              </div>
            ) : null}
            <div className="mt-4 space-y-3 text-sm text-[#52637d]">
              <div className="flex items-center justify-between"><span>{ui.subtotal}</span><span className="font-semibold text-[#0f1f38]">{formatPrice(totals.subtotal)}</span></div>
              <div className="flex items-center justify-between"><span>{ui.pieces}</span><span className="font-semibold text-[#0f1f38]">{totals.pieces}</span></div>
              <div className="flex items-center justify-between"><span>{ui.discount}</span><span className="font-semibold text-[#0f1f38]">{formatPrice(totals.appliedDiscount)}</span></div>
            </div>
            <div className="mt-5 rounded-[1.5rem] bg-[#eaf0f7] px-4 py-4"><div className="flex items-center justify-between"><span className="text-sm font-semibold text-[#52637d]">{ui.total}</span><span className="text-2xl font-semibold text-[#0f1f38]">{formatPrice(totals.total)}</span></div></div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <button onClick={() => completeSale(false)} disabled={saleButtonDisabled} className="w-full rounded-[1.5rem] bg-[#0f1f38] px-5 py-4 text-sm font-semibold text-[#f5f8fc] transition hover:bg-[#1d1730] disabled:cursor-not-allowed disabled:bg-[#8b7b70] disabled:text-[#f7efe6] disabled:opacity-100">{submitting ? ui.processing : ui.completeSale}</button>
              <button type="button" onClick={() => completeSale(true)} disabled={saleButtonDisabled} className="w-full rounded-[1.5rem] border border-[#cad8ea] bg-[#f3f7fc] px-5 py-4 text-sm font-semibold text-[#0f1f38] transition hover:bg-[#f3e7d9] disabled:cursor-not-allowed disabled:border-[#d8cbbd] disabled:bg-[#f3ede6] disabled:text-[#8b7b70] disabled:opacity-100">{submitting ? ui.processing : ui.completeAndPrint}</button>
            </div>
            {saleDisabledReason ? (
              <p className="mt-3 text-center text-xs font-medium text-[#235397]">{saleDisabledReason}</p>
            ) : null}
            {!currentShift ? (
              <button
                type="button"
                onClick={openShift}
                disabled={shiftLoading}
                className="mt-3 w-full rounded-[1.25rem] border border-[#d8c3aa] bg-[#f3f7fc] px-4 py-3 text-sm font-semibold text-[#0f1f38] transition hover:bg-[#f3e5d3] disabled:cursor-not-allowed disabled:bg-[#efe6dc] disabled:text-[#52637d] disabled:opacity-100"
                >
                  {ui.openShiftNow}
                </button>
            ) : null}
          </section>
        </div>
      </div>

      <div className="mt-8 space-y-6">
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {[{ label: ui.salesToday, value: formatPrice(summary.today?.totalSales || 0) }, { label: ui.invoicesToday, value: summary.today?.invoices || 0 }, { label: ui.salesMonth, value: formatPrice(summary.month?.totalSales || 0) }, { label: ui.estimatedProfit, value: formatPrice(summary.today?.estimatedProfit || 0) }].map((card) => (
            <div key={card.label} className="rounded-[1.5rem] border border-[#dbe3ee] bg-white p-5 shadow-sm"><p className="text-xs uppercase tracking-[0.25em] text-[#235397]">{card.label}</p><p className="mt-3 text-3xl font-semibold text-[#0f1f38]">{card.value}</p></div>
          ))}
        </section>

        <div className="grid gap-6 xl:grid-cols-2">
          <section className="rounded-[2rem] border border-[#dbe3ee] bg-white p-5 shadow-[0_20px_60px_rgba(15,42,77,0.08)]">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-[#235397]">{ui.shiftControl}</p>
                <h3 className="mt-2 font-serif text-3xl text-[#0f1f38]">{ui.activeShift}</h3>
                {user?.name ? <p className="mt-2 text-sm text-[#5b6f8c]">{ui.cashier}: {user.name}</p> : null}
              </div>
              <span className={`rounded-full px-4 py-2 text-xs font-semibold ${currentShift ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-stone-100 text-stone-600 border border-stone-200'}`}>
                {currentShift ? ui.shiftOpenState : ui.shiftIdleState}
              </span>
            </div>

            {currentShift ? (
              <div className="mt-5 space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-[1.25rem] border border-[#e3eaf3] bg-[#f3f7fc] px-4 py-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-[#235397]">{ui.shiftStartedAt}</p>
                    <p className="mt-2 text-sm font-semibold text-[#0f1f38]">{new Date(currentShift.openedAt).toLocaleString()}</p>
                  </div>
                  <div className="rounded-[1.25rem] border border-[#e3eaf3] bg-[#f3f7fc] px-4 py-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-[#235397]">{ui.openingFloat}</p>
                    <p className="mt-2 text-sm font-semibold text-[#0f1f38]">{formatPrice(currentShift.openingFloat || 0)}</p>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-[1.25rem] border border-emerald-200 bg-emerald-50 px-4 py-4 shadow-sm">
                    <p className="text-xs uppercase tracking-[0.2em] text-emerald-700">{ui.expectedCash}</p>
                    <p className="mt-2 text-xl font-semibold text-emerald-900">{formatPrice(currentShift.expectedCash || 0)}</p>
                  </div>
                  <div className="rounded-[1.25rem] border border-sky-200 bg-sky-50 px-4 py-4 shadow-sm">
                    <p className="text-xs uppercase tracking-[0.2em] text-sky-700">{ui.expectedCard}</p>
                    <p className="mt-2 text-xl font-semibold text-sky-900">{formatPrice(currentShift.expectedCard || 0)}</p>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#0f1f38]">{ui.actualCash}</label>
                    <input type="number" min="0" step="0.01" value={actualCash} onChange={(event) => setActualCash(event.target.value)} className="w-full rounded-2xl border border-[#cfdcec] bg-white px-4 py-3 text-sm text-[#0f1f38] outline-none focus:border-[#235397]" />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#0f1f38]">{ui.actualCard}</label>
                    <input type="number" min="0" step="0.01" value={actualCard} onChange={(event) => setActualCard(event.target.value)} className="w-full rounded-2xl border border-[#cfdcec] bg-white px-4 py-3 text-sm text-[#0f1f38] outline-none focus:border-[#235397]" />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#0f1f38]">{ui.shiftNotes}</label>
                  <textarea value={shiftNotes} onChange={(event) => setShiftNotes(event.target.value)} rows={3} className="w-full rounded-2xl border border-[#cfdcec] bg-white px-4 py-3 text-sm text-[#0f1f38] outline-none focus:border-[#235397]" />
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-[1.25rem] border border-[#e3eaf3] bg-[#fbfdff] px-4 py-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-[#235397]">{ui.invoice}</p>
                    <p className="mt-2 text-xl font-semibold text-[#0f1f38]">{currentShift.invoicesCount || 0}</p>
                  </div>
                  <div className="rounded-[1.25rem] border border-[#e3eaf3] bg-[#fbfdff] px-4 py-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-[#235397]">{ui.pieces}</p>
                    <p className="mt-2 text-xl font-semibold text-[#0f1f38]">{currentShift.piecesCount || 0}</p>
                  </div>
                  <div className="rounded-[1.25rem] border border-[#e3eaf3] bg-[#fbfdff] px-4 py-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-[#235397]">{ui.variance}</p>
                    <p className={`mt-2 text-xl font-semibold ${Number((Number(actualCash || 0) + Number(actualCard || 0)) - Number(currentShift.expectedTotal || 0)) >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>
                      {formatPrice((Number(actualCash || 0) + Number(actualCard || 0)) - Number(currentShift.expectedTotal || 0))}
                    </p>
                  </div>
                </div>

                <button onClick={closeShift} disabled={shiftLoading} className="w-full rounded-[1.5rem] bg-[#1d1730] px-5 py-4 text-sm font-semibold text-[#f5f8fc] transition hover:bg-[#0f1f38] disabled:cursor-not-allowed disabled:bg-[#766d86] disabled:text-[#f1f5fa] disabled:opacity-100">
                  {ui.closeShift}
                </button>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                <p className="text-sm leading-7 text-[#4f6280]">{ui.noShift}</p>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#0f1f38]">{ui.openingFloat}</label>
                  <input type="number" min="0" step="0.01" value={openingFloat} onChange={(event) => setOpeningFloat(event.target.value)} className="w-full rounded-2xl border border-[#cfdcec] bg-white px-4 py-3 text-sm text-[#0f1f38] outline-none focus:border-[#235397]" />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#0f1f38]">{ui.shiftNotes}</label>
                  <textarea value={shiftNotes} onChange={(event) => setShiftNotes(event.target.value)} rows={3} className="w-full rounded-2xl border border-[#cfdcec] bg-white px-4 py-3 text-sm text-[#0f1f38] outline-none focus:border-[#235397]" />
                </div>
                <button onClick={openShift} disabled={shiftLoading} className="w-full rounded-[1.5rem] bg-[#5aa2ff] px-5 py-4 text-sm font-semibold text-[#1d1730] transition hover:bg-[#c2994c] disabled:cursor-not-allowed disabled:bg-[#e5c78c] disabled:text-[#4a3727] disabled:opacity-100">
                  {ui.openShift}
                </button>
              </div>
            )}
          </section>

          <section className="rounded-[2rem] border border-[#dbe3ee] bg-white p-5 shadow-[0_20px_60px_rgba(15,42,77,0.08)]">
            <h3 className="text-xs uppercase tracking-[0.3em] text-[#235397]">{ui.salesLogToday}</h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="rounded-[1.25rem] border border-emerald-100 bg-emerald-50 px-4 py-4">
                <p className="text-xs uppercase tracking-[0.2em] text-emerald-700">{ui.cashSales}</p>
                <p className="mt-2 text-xl font-semibold text-emerald-900">{formatPrice(summary.today?.cashSales || 0)}</p>
              </div>
              <div className="rounded-[1.25rem] border border-sky-200 bg-sky-50 px-4 py-4 shadow-sm">
                <p className="text-xs uppercase tracking-[0.2em] text-sky-700">{ui.cardSales}</p>
                <p className="mt-2 text-xl font-semibold text-sky-900">{formatPrice(summary.today?.cardSales || 0)}</p>
              </div>
              <div className="rounded-[1.25rem] border border-amber-100 bg-amber-50 px-4 py-4">
                <p className="text-xs uppercase tracking-[0.2em] text-amber-700">{ui.mixedSales}</p>
                <p className="mt-2 text-xl font-semibold text-amber-900">{formatPrice(summary.today?.mixedSales || 0)}</p>
              </div>
            </div>
            <div className="mt-4 space-y-3">
              {(summary.recentTodaySales || []).length ? summary.recentTodaySales.map((sale) => {
                const badge = paymentBadge(sale.paymentMethod);
                return (
                  <div key={sale._id} className="rounded-[1.25rem] border border-[#e3eaf3] px-4 py-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-[#0f1f38]">{sale.invoiceNumber || String(sale._id || '').slice(-8)}</p>
                        <p className="mt-1 text-xs text-[#5b6f8c]">{sale.customerName || '-'}</p>
                      </div>
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${badge.className}`}>{badge.label}</span>
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-3 text-xs text-[#5b6f8c]">
                      <span>{new Date(sale.createdAt).toLocaleTimeString()}</span>
                      <span>{ui.qty}: {sale.itemsCount || 0}</span>
                      <span className="text-sm font-semibold text-[#0f1f38]">{formatPrice(sale.total || 0)}</span>
                    </div>
                  </div>
                );
              }) : <p className="text-sm text-[#66799a]">{ui.noRecentSales}</p>}
            </div>
          </section>

          <section className="rounded-[2rem] border border-[#dbe3ee] bg-white p-5 shadow-[0_20px_60px_rgba(15,42,77,0.08)]">
            <div className="flex items-center justify-between gap-3">
              <div><p className="text-xs uppercase tracking-[0.3em] text-[#235397]">{ui.lastSale}</p><h3 className="mt-2 font-serif text-2xl text-[#0f1f38]">{ui.lastSale}</h3></div>
              {lastOrder ? <button onClick={() => printReceipt(lastOrder)} className="rounded-full border border-[#cad8ea] px-4 py-2 text-sm font-semibold text-[#0f1f38] hover:bg-[#f3f7fc]">{ui.printReceipt}</button> : null}
            </div>
            {lastOrder ? (
              <div className="mt-4 space-y-2 text-sm text-[#52637d]">
                <div className="flex items-center justify-between"><span>{ui.invoice}</span><span className="font-semibold text-[#0f1f38]">{lastOrder.invoiceNumber || String(lastOrder._id || '').slice(-8)}</span></div>
                <div className="flex items-center justify-between"><span>{ui.customer}</span><span className="font-semibold text-[#0f1f38]">{lastOrder.shippingAddress?.fullName || '-'}</span></div>
                <div className="flex items-center justify-between"><span>{ui.total}</span><span className="font-semibold text-[#0f1f38]">{formatPrice(lastOrder.total || 0)}</span></div>
                <button onClick={() => voidSale(lastOrder._id)} className="mt-3 w-full rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 hover:bg-red-100">{ui.voidSale}</button>
              </div>
            ) : <p className="mt-4 text-sm text-[#66799a]">{ui.noRecentSales}</p>}
          </section>

          <section className="rounded-[2rem] border border-[#dbe3ee] bg-white p-5 shadow-[0_20px_60px_rgba(15,42,77,0.08)]">
            <h3 className="text-xs uppercase tracking-[0.3em] text-[#235397]">{ui.recentSales}</h3>
            <div className="mt-4 space-y-3">{(summary.recentSales || []).length ? summary.recentSales.map((sale) => (<div key={sale._id} className="rounded-[1.25rem] border border-[#e3eaf3] px-4 py-3"><div className="flex items-center justify-between gap-3 text-sm"><span className="font-semibold text-[#0f1f38]">{sale.invoiceNumber || String(sale._id || '').slice(-8)}</span><div className="flex items-center gap-2"><span className="text-[#52637d]">{formatPrice(sale.total || 0)}</span><button onClick={() => voidSale(sale._id)} className="rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-100">{ui.voidSale}</button></div></div><div className="mt-2 flex items-center justify-between gap-3 text-xs text-[#5b6f8c]"><span>{sale.customerName || '-'}</span><span>{new Date(sale.createdAt).toLocaleTimeString()}</span></div></div>)) : <p className="text-sm text-[#66799a]">{ui.noRecentSales}</p>}</div>
          </section>

          <section className="rounded-[2rem] border border-[#dbe3ee] bg-white p-5 shadow-[0_20px_60px_rgba(15,42,77,0.08)]">
            <h3 className="text-xs uppercase tracking-[0.3em] text-[#235397]">{ui.topProducts}</h3>
            <div className="mt-4 space-y-3">{(summary.topProducts || []).length ? summary.topProducts.map((item, index) => (<div key={`${item.product || index}`} className="flex items-center justify-between gap-3 rounded-[1.25rem] border border-[#e3eaf3] px-4 py-3"><div><p className="font-semibold text-[#0f1f38]">{item.name || '-'}</p><p className="mt-1 text-xs text-[#5b6f8c]">{ui.qty}: {item.quantitySold || item.quantity || 0}</p></div><span className="text-sm font-semibold text-[#0f1f38]">{formatPrice(item.revenue || 0)}</span></div>)) : <p className="text-sm text-[#66799a]">{ui.noTopProducts}</p>}</div>
          </section>

          <section className="rounded-[2rem] border border-[#dbe3ee] bg-white p-5 shadow-[0_20px_60px_rgba(15,42,77,0.08)]">
            <div className="flex items-center justify-between gap-3"><h3 className="text-xs uppercase tracking-[0.3em] text-[#235397]">{ui.lowStock}</h3>{summary.month?.bestDay ? <span className="text-xs text-[#5b6f8c]">{ui.bestDay}: {summary.month.bestDay.date}</span> : null}</div>
            <div className="mt-4 space-y-3">{(summary.lowProducts || []).length ? summary.lowProducts.map((product) => { const stock = Number(product.stock || 0); const tone = getStockTone(stock); return <div key={product._id} className="flex items-center justify-between gap-3 rounded-[1.25rem] border border-[#e3eaf3] px-4 py-3"><div><p className="font-semibold text-[#0f1f38]">{getLocalizedValue(product.name)}</p><p className="mt-1 text-xs text-[#5b6f8c]">{ui.stock}: {stock}</p></div><span className={`rounded-full px-3 py-1 text-xs font-semibold ${tone.className}`}>{tone.label}</span></div>; }) : <p className="text-sm text-[#66799a]">{ui.noLowStock}</p>}</div>
          </section>

          <section className="rounded-[2rem] border border-[#dbe3ee] bg-white p-5 shadow-[0_20px_60px_rgba(15,42,77,0.08)]">
            <div className="flex items-center justify-between gap-3">
              <div><p className="text-xs uppercase tracking-[0.3em] text-[#235397]">{ui.monthlyPerformance}</p><h3 className="mt-2 font-serif text-2xl text-[#0f1f38]">{ui.monthlyPerformance}</h3></div>
              <span className="rounded-full border border-[#dbe3ee] bg-[#f3f7fc] px-4 py-2 text-xs font-semibold text-[#52637d]">{formatPrice(monthSales)}</span>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="rounded-[1.25rem] border border-[#e3eaf3] bg-[#fbfdff] px-4 py-4">
                <p className="text-xs uppercase tracking-[0.2em] text-[#235397]">{ui.monthInvoicesLabel}</p>
                <p className="mt-2 text-xl font-semibold text-[#0f1f38]">{monthInvoices}</p>
              </div>
              <div className="rounded-[1.25rem] border border-[#e3eaf3] bg-[#fbfdff] px-4 py-4">
                <p className="text-xs uppercase tracking-[0.2em] text-[#235397]">{ui.averageInvoice}</p>
                <p className="mt-2 text-xl font-semibold text-[#0f1f38]">{formatPrice(monthlyAverageTicket)}</p>
              </div>
              <div className="rounded-[1.25rem] border border-[#e3eaf3] bg-[#fbfdff] px-4 py-4">
                <p className="text-xs uppercase tracking-[0.2em] text-[#235397]">{ui.bestSalesDay}</p>
                <p className="mt-2 text-sm font-semibold text-[#0f1f38]">{summary.month?.bestDay ? summary.month.bestDay.date : ui.noBestDay}</p>
              </div>
            </div>
          </section>
        </div>

        <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-[2rem] border border-[#dbe3ee] bg-[linear-gradient(135deg,#f8fbff,#eaf0f7)] p-5 shadow-[0_20px_60px_rgba(15,42,77,0.08)]">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-[#235397]">{ui.monthlyTarget}</p>
              <h3 className="mt-2 font-serif text-3xl text-[#0f1f38]">{ui.targetProgress}</h3>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-[#4f6280]">
                {monthlySalesTarget > 0
                  ? `${ui.achieved}: ${formatPrice(monthSales)} / ${formatPrice(monthlySalesTarget)}`
                  : ui.setTargetFirst}
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-[1.25rem] border border-white/70 bg-white/85 px-4 py-4">
                <p className="text-xs uppercase tracking-[0.2em] text-[#235397]">{ui.monthlyTarget}</p>
                <p className="mt-2 text-xl font-semibold text-[#0f1f38]">{monthlySalesTarget > 0 ? formatPrice(monthlySalesTarget) : '—'}</p>
              </div>
              <div className="rounded-[1.25rem] border border-white/70 bg-white/85 px-4 py-4">
                <p className="text-xs uppercase tracking-[0.2em] text-[#235397]">{ui.achieved}</p>
                <p className="mt-2 text-xl font-semibold text-[#0f1f38]">{formatPrice(monthSales)}</p>
              </div>
              <div className="rounded-[1.25rem] border border-white/70 bg-white/85 px-4 py-4">
                <p className="text-xs uppercase tracking-[0.2em] text-[#235397]">{monthlySalesTarget > 0 && exceededTarget > 0 ? ui.overTarget : ui.remaining}</p>
                <p className={`mt-2 text-xl font-semibold ${monthlySalesTarget > 0 && exceededTarget > 0 ? 'text-emerald-700' : 'text-[#0f1f38]'}`}>
                  {monthlySalesTarget > 0 ? formatPrice(exceededTarget > 0 ? exceededTarget : remainingTarget) : '—'}
                </p>
              </div>
            </div>
          </div>
          <div className="mt-5">
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="font-medium text-[#4f6280]">{ui.targetProgress}</span>
              <span className="font-semibold text-[#0f1f38]">{monthlySalesTarget > 0 ? `${targetProgress.toFixed(1)}%` : '—'}</span>
            </div>
            <div className="h-4 overflow-hidden rounded-full bg-white/90">
              <div
                className={`h-full rounded-full transition-all ${monthlySalesTarget > 0 && targetProgress >= 100 ? 'bg-emerald-500' : 'bg-[#1d1730]'}`}
                style={{ width: `${monthlySalesTarget > 0 ? progressWidth : 0}%` }}
              />
            </div>
          </div>
        </section>

        <section className="rounded-[2rem] border border-[#dbe3ee] bg-[linear-gradient(135deg,#fbfdff,#efe4d7)] p-5 shadow-[0_20px_60px_rgba(15,42,77,0.08)]">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-[#235397]">{ui.weeklyTarget}</p>
              <h3 className="mt-2 font-serif text-3xl text-[#0f1f38]">{ui.weeklyTarget}</h3>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-[#4f6280]">
                {weeklySalesTarget > 0
                  ? `${ui.achieved}: ${formatPrice(weeklySales)} / ${formatPrice(weeklySalesTarget)}`
                  : ui.setTargetFirst}
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-[1.25rem] border border-white/70 bg-white/85 px-4 py-4">
                <p className="text-xs uppercase tracking-[0.2em] text-[#235397]">{ui.weeklyTarget}</p>
                <p className="mt-2 text-xl font-semibold text-[#0f1f38]">{weeklySalesTarget > 0 ? formatPrice(weeklySalesTarget) : '—'}</p>
              </div>
              <div className="rounded-[1.25rem] border border-white/70 bg-white/85 px-4 py-4">
                <p className="text-xs uppercase tracking-[0.2em] text-[#235397]">{ui.achieved}</p>
                <p className="mt-2 text-xl font-semibold text-[#0f1f38]">{formatPrice(weeklySales)}</p>
              </div>
              <div className="rounded-[1.25rem] border border-white/70 bg-white/85 px-4 py-4">
                <p className="text-xs uppercase tracking-[0.2em] text-[#235397]">{weeklySalesTarget > 0 && weeklyExceeded > 0 ? ui.overTarget : ui.remaining}</p>
                <p className={`mt-2 text-xl font-semibold ${weeklySalesTarget > 0 && weeklyExceeded > 0 ? 'text-emerald-700' : 'text-[#0f1f38]'}`}>
                  {weeklySalesTarget > 0 ? formatPrice(weeklyExceeded > 0 ? weeklyExceeded : weeklyRemaining) : '—'}
                </p>
              </div>
            </div>
          </div>
          <div className="mt-5">
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="font-medium text-[#4f6280]">{ui.targetProgress}</span>
              <span className="font-semibold text-[#0f1f38]">{weeklySalesTarget > 0 ? `${weeklyProgress.toFixed(1)}%` : '—'}</span>
            </div>
            <div className="h-4 overflow-hidden rounded-full bg-white/90">
              <div className={`h-full rounded-full transition-all ${weeklySalesTarget > 0 && weeklyProgress >= 100 ? 'bg-emerald-500' : 'bg-[#1D6FE0]'}`} style={{ width: `${weeklySalesTarget > 0 ? weeklyProgressWidth : 0}%` }} />
            </div>
          </div>
        </section>
        </div>
      </div>
    </div>
  );
};

export default CashierPOS;




