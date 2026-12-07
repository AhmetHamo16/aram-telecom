// Labels for the stock-out log and form (shared by cashier and admin screens).
export const STOCK_TEXT = {
  ar: {
    title: 'سجل إخراج البضاعة', empty: 'ما في بضاعة مطلوعة من المخزون.', when: 'التاريخ', product: 'المنتج', qty: 'الكمية', reason: 'السبب', note: 'ملاحظة', by: 'بواسطة', excel: 'تنزيل إكسل', refresh: 'تحديث',
    cashierHint: 'يظهر هنا آخر يومين فقط. صاحب المحل يرى السجل كاملًا من لوحة الإدارة.',
    reasons: { damaged: 'تالف', supplier_return: 'مرتجع للمورد', shop_use: 'استعمال المحل', lost: 'مفقود', gift: 'هدية', other: 'غير ذلك' },
  },
  tr: {
    title: 'Stoktan çıkış kaydı', empty: 'Stoktan çıkış yok.', when: 'Tarih', product: 'Ürün', qty: 'Adet', reason: 'Sebep', note: 'Not', by: 'Kişi', excel: 'Excel indir', refresh: 'Yenile',
    cashierHint: 'Burada yalnızca son iki gün görünür. Tam kaydı mağaza sahibi yönetim panelinden görür.',
    reasons: { damaged: 'Hasarlı', supplier_return: 'Tedarikçiye iade', shop_use: 'Mağaza kullanımı', lost: 'Kayıp', gift: 'Hediye', other: 'Diğer' },
  },
  en: {
    title: 'Stock-out log', empty: 'Nothing has been taken out of stock.', when: 'Date', product: 'Product', qty: 'Qty', reason: 'Reason', note: 'Note', by: 'By', excel: 'Download Excel', refresh: 'Refresh',
    cashierHint: 'Only the last two days show here. The owner sees the full log in the admin panel.',
    reasons: { damaged: 'Damaged', supplier_return: 'Returned to supplier', shop_use: 'Shop use', lost: 'Lost', gift: 'Gift', other: 'Other' },
  },
};
