import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Loader from '../../../components/shared/Loader';
import { productService } from '../../../services/productService';
import { settingsService } from '../../../services/settingsService';
import { categoryService } from '../../../services/categoryService';
import useTranslation from '../../../hooks/useTranslation';
import useCurrencyStore from '../../../store/useCurrencyStore';
import toast from 'react-hot-toast';
import { printBarcodeLabels, productLabels } from '../../../utils/barcode';
import ConfirmationModal from '../../../components/shared/ConfirmationModal';
import { arCount } from '../../../utils/arCount';
import { getProductFallbackImage, resolveProductImage } from '../../../utils/assets';

const BADGE_NAMES = {
  ar: { Featured: 'مميز', New: 'جديد', Sale: 'تخفيض', 'Best Seller': 'الأكثر مبيعًا', 'Coming Soon': 'قريبًا' },
  tr: { Featured: 'Öne çıkan', New: 'Yeni', Sale: 'İndirim', 'Best Seller': 'Çok satan', 'Coming Soon': 'Yakında' },
};

const ProductList = () => {
  const { t, language } = useTranslation('admin');
  const formatPrice = useCurrencyStore((state) => state.formatPrice);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterStock, setFilterStock] = useState('');
  const [catalog, setCatalog] = useState('');
  const catalogLabel = { ar: 'الكتالوج', tr: 'Katalog', en: 'Catalog' }[language];
  const [sortField, setSortField] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 50;
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkActionType, setBulkActionType] = useState('');
  const [bulkData, setBulkData] = useState('');
  const [confirmModal, setConfirmModal] = useState({ isOpen: false, type: '', id: null, message: '', title: '' });

  const uiMap = {
    en: {
      deleteProduct: 'Delete Product', deleteConfirm: 'Delete this product permanently?', duplicateProduct: 'Duplicate Product', duplicateConfirm: 'Clone this product along with all its variants and images?', productDeleted: 'Product deleted successfully', productDuplicated: 'Product duplicated successfully', bulkDone: 'Bulk action completed', actionFailed: 'Action failed', statusUpdated: 'Status updated', statusUpdateFailed: 'Status update failed', selectAction: 'Select an action type', selectOne: 'Select at least one product', selectTargetCategory: 'Please select a target category.', confirmBulk: 'Confirm Bulk Action', executeBulk: 'Apply', productsWord: 'products', selected: 'Selected', bulkActions: 'Bulk Actions', deleteSelected: 'Delete Selected', changeCategory: 'Change Category', markFeatured: 'Mark Featured Status', enableDisable: 'Enable / Disable', selectCategory: 'Select Category', selectStatus: 'Select Status', featureOn: 'Feature (On)', featureOff: 'Un-feature (Off)', enableActive: 'Enable (Active)', disableHidden: 'Disable (Hidden)', allCategories: 'All Categories', allStatuses: 'All Statuses', activeOnly: 'Active Only', inactiveOnly: 'Inactive Only', featuredOnly: 'Featured Only', allStock: 'All Stock', inStock: 'In Stock', outOfStock: 'Out of Stock', lowStock: 'Low Stock (< 5)', searchByName: 'Search by name...', productDetails: 'Details', stock: 'Stock', date: 'Date', unknown: 'Unknown', uncategorized: 'Uncategorized', variants: 'Variants', pcsTotal: 'pcs total', pcs: 'pcs', active: 'Active', hidden: 'Hidden', featured: 'Featured', standard: 'Standard', duplicate: 'Duplicate', noProducts: 'No products found. Add some!', showing: 'Showing', to: 'to', of: 'of', results: 'Results', previous: 'Previous', next: 'Next', confirm: 'Confirm', readyLabel: 'Ready', lowStockLabel: 'Only a few left', outOfStockLabel: 'Out of stock', printBarcode: 'Print Barcode', barcodeLabel: 'Barcode Label', barcodeMissing: 'This product does not have a barcode yet.', barcodeValue: 'Barcode'
    },
    ar: {
      deleteProduct: 'حذف المنتج', deleteConfirm: 'هل أنت متأكد من حذف هذا المنتج نهائيًا؟', duplicateProduct: 'نسخ المنتج', duplicateConfirm: 'هل تريد نسخ هذا المنتج مع جميع متغيراته وصوره؟', productDeleted: 'تم حذف المنتج بنجاح', productDuplicated: 'تم نسخ المنتج بنجاح', bulkDone: 'تم تنفيذ الإجراء الجماعي', actionFailed: 'فشل تنفيذ الإجراء', statusUpdated: 'تم تحديث الحالة', statusUpdateFailed: 'فشل تحديث الحالة', selectAction: 'اختر نوع الإجراء', selectOne: 'اختر منتجًا واحدًا على الأقل', selectTargetCategory: 'يرجى اختيار الفئة المستهدفة.', confirmBulk: 'تأكيد الإجراء الجماعي', executeBulk: 'تطبيق', productsWord: 'منتج', selected: 'محدد', bulkActions: 'إجراءات جماعية', deleteSelected: 'حذف المحدد', changeCategory: 'تغيير الفئة', markFeatured: 'تحديث التمييز', enableDisable: 'تفعيل / إخفاء', selectCategory: 'اختر فئة', selectStatus: 'اختر الحالة', featureOn: 'تمييز', featureOff: 'إلغاء التمييز', enableActive: 'تفعيل', disableHidden: 'إخفاء', allCategories: 'كل الفئات', allStatuses: 'كل الحالات', activeOnly: 'النشطة فقط', inactiveOnly: 'المخفية فقط', featuredOnly: 'المميزة فقط', allStock: 'كل المخزون', inStock: 'متوفر', outOfStock: 'غير متوفر', lowStock: 'مخزون منخفض (< 5)', searchByName: 'ابحث بالاسم...', productDetails: 'التفاصيل', stock: 'المخزون', date: 'التاريخ', unknown: 'غير معروف', uncategorized: 'بدون فئة', variants: 'المتغيرات', pcsTotal: 'قطعة إجمالًا', pcs: 'قطعة', active: 'نشط', hidden: 'مخفي', featured: 'مميز', standard: 'عادي', duplicate: 'نسخ', noProducts: 'لا توجد منتجات. أضف منتجًا جديدًا!', showing: 'عرض', to: 'إلى', of: 'من', results: 'نتائج', previous: 'السابق', next: 'التالي', confirm: 'تأكيد', readyLabel: 'جاهز', lowStockLabel: 'متبقٍ عدد قليل', outOfStockLabel: 'غير متوفر', printBarcode: 'طباعة الباركود', barcodeLabel: 'ملصق الباركود', barcodeMissing: 'هذا المنتج لا يحتوي على باركود بعد.', barcodeValue: 'الباركود'
    },
    tr: {
      deleteProduct: 'Ürünü Sil', deleteConfirm: 'Bu ürün kalıcı olarak silinsin mi?', duplicateProduct: 'Ürünü Kopyala', duplicateConfirm: 'Bu ürün tüm varyant ve görsellerle kopyalansın mı?', productDeleted: 'Ürün başarıyla silindi', productDuplicated: 'Ürün başarıyla kopyalandı', bulkDone: 'Toplu işlem tamamlandı', actionFailed: 'İşlem başarısız oldu', statusUpdated: 'Durum güncellendi', statusUpdateFailed: 'Durum güncellenemedi', selectAction: 'Bir işlem seçin', selectOne: 'En az bir ürün seçin', selectTargetCategory: 'Lütfen hedef kategori seçin.', confirmBulk: 'Toplu İşlemi Onayla', executeBulk: 'Uygula', productsWord: 'ürün', selected: 'Seçili', bulkActions: 'Toplu İşlemler', deleteSelected: 'Seçilenleri Sil', changeCategory: 'Kategori Değiştir', markFeatured: 'Öne Çıkan Durumu', enableDisable: 'Etkin / Gizli', selectCategory: 'Kategori Seç', selectStatus: 'Durum Seç', featureOn: 'Öne Çıkar', featureOff: 'Öne Çıkarmayı Kaldır', enableActive: 'Etkinleştir', disableHidden: 'Gizle', allCategories: 'Tüm Kategoriler', allStatuses: 'Tüm Durumlar', activeOnly: 'Sadece Aktif', inactiveOnly: 'Sadece Pasif', featuredOnly: 'Sadece Öne Çıkan', allStock: 'Tüm Stok', inStock: 'Stokta Var', outOfStock: 'Stokta Yok', lowStock: 'Düşük Stok (< 5)', searchByName: 'İsme göre ara...', productDetails: 'Detayları', stock: 'Stok', date: 'Tarih', unknown: 'Bilinmiyor', uncategorized: 'Kategorisiz', variants: 'Varyant', pcsTotal: 'adet toplam', pcs: 'adet', active: 'Aktif', hidden: 'Gizli', featured: 'Öne Çıkan', standard: 'Standart', duplicate: 'Kopyala', noProducts: 'Ürün bulunamadı. Yeni ürün ekleyin!', showing: 'Gösterilen', to: '-', of: 'toplam', results: 'sonuç', previous: 'Önceki', next: 'Sonraki', confirm: 'Onayla', readyLabel: 'Hazır', lowStockLabel: 'Az sayıda kaldı', outOfStockLabel: 'Stokta yok', printBarcode: 'Barkodu Yazdır', barcodeLabel: 'Barkod Etiketi', barcodeMissing: 'Bu ürün için henüz barkod tanımlanmamış.', barcodeValue: 'Barkod'
    }
  };

  const ui = uiMap[language] || uiMap.en;
  // Arabic counted nouns change form with the number (2 → dual, 3–10 → plural).
  const pcsText = (n) => (language === 'ar' ? arCount(n, 'قطعة', 'قطعتان', 'قطع') : `${n} ${ui.pcs}`);
  const variantsText = (n) => (language === 'ar' ? arCount(n, 'متغير', 'متغيران', 'متغيرات') : `${n} ${ui.variants}`);
  const extra = {
    en: { addStore: 'Add store-only product', storeOnly: 'Store only', online: 'Online too', storeOnlyFilter: 'Store-only items', dealTitle: 'Today’s deal on the home page', dealOn: 'Shown', dealOff: 'Hidden', dealAuto: 'Automatic (a different discounted product every day)', dealPick: 'Product', dealEnds: 'Ends at (optional)', dealSave: 'Save', dealSaved: 'Today’s deal updated', makeDeal: 'Make today’s deal', isDeal: 'Today’s deal', dealNoSale: 'Tip: give the product a sale price so the discount shows.' },
    ar: { addStore: 'إضافة منتج للمحل فقط', storeOnly: 'للمحل فقط', online: 'في المتجر الإلكتروني أيضًا', storeOnlyFilter: 'منتجات المحل فقط', dealTitle: 'عرض اليوم في الصفحة الرئيسية', dealOn: 'ظاهر', dealOff: 'مخفي', dealAuto: 'تلقائي (منتج مخفّض مختلف كل يوم)', dealPick: 'المنتج', dealEnds: 'ينتهي في (اختياري)', dealSave: 'حفظ', dealSaved: 'تم تحديث عرض اليوم', makeDeal: 'اجعله عرض اليوم', isDeal: 'عرض اليوم', dealNoSale: 'ملاحظة: أضف سعرًا مخفّضًا للمنتج لتظهر نسبة الخصم.' },
    tr: { addStore: 'Sadece mağaza ürünü ekle', storeOnly: 'Sadece mağaza', online: 'Online da', storeOnlyFilter: 'Sadece mağaza ürünleri', dealTitle: 'Ana sayfada Günün fırsatı', dealOn: 'Gösteriliyor', dealOff: 'Gizli', dealAuto: 'Otomatik (her gün farklı indirimli ürün)', dealPick: 'Ürün', dealEnds: 'Bitiş (isteğe bağlı)', dealSave: 'Kaydet', dealSaved: 'Günün fırsatı güncellendi', makeDeal: 'Günün fırsatı yap', isDeal: 'Günün fırsatı', dealNoSale: 'İpucu: indirimin görünmesi için ürüne indirimli fiyat girin.' },
  }[language] || {};
  // Deleting moves products to the trash (restorable for 30 days).
  const trashCopy = {
    en: { trash: 'Trash', deleteConfirm: 'Move this product to the trash? You can restore it within 30 days.', deleted: 'Moved to the trash (restorable for 30 days)', bulkDeleteConfirm: 'Move the selected products to the trash? You can restore them within 30 days.' },
    ar: { trash: 'سلة المحذوفات', deleteConfirm: 'نقل هذا المنتج إلى سلة المحذوفات؟ يمكنك استرجاعه خلال 30 يومًا.', deleted: 'نُقل إلى سلة المحذوفات (يمكن استرجاعه خلال 30 يومًا)', bulkDeleteConfirm: 'نقل المنتجات المحددة إلى سلة المحذوفات؟ يمكنك استرجاعها خلال 30 يومًا.' },
    tr: { trash: 'Çöp kutusu', deleteConfirm: 'Bu ürün çöp kutusuna taşınsın mı? 30 gün içinde geri alabilirsiniz.', deleted: 'Çöp kutusuna taşındı (30 gün içinde geri alınabilir)', bulkDeleteConfirm: 'Seçilen ürünler çöp kutusuna taşınsın mı? 30 gün içinde geri alabilirsiniz.' },
  }[language] || {};
  const [deal, setDeal] = useState({ enabled: true, product: '', endsAt: '' });
  const toLocalInput = (d) => { if (!d) return ''; const x = new Date(d); return new Date(x.getTime() - x.getTimezoneOffset() * 60000).toISOString().slice(0, 16); };
  useEffect(() => {
    settingsService.getSettings().then((res) => {
      const d = res?.data?.dailyDeal || {};
      setDeal({ enabled: d.enabled !== false, product: d.product || '', endsAt: toLocalInput(d.endsAt) });
    }).catch(() => {});
  }, []);
  const saveDeal = async (next) => {
    const value = { ...deal, ...next };
    try {
      await settingsService.updateSettings({ dailyDeal: { enabled: value.enabled, product: value.product || null, endsAt: value.endsAt ? new Date(value.endsAt).toISOString() : null } });
      setDeal(value);
      toast.success(extra.dealSaved);
    } catch { toast.error(ui.actionFailed); }
  };
  const dealProduct = products.find((p) => p._id === deal.product);

  const getLocalizedValue = (value) => {
    if (!value) return '';
    if (typeof value === 'string') return value;
    return value[language] || value.en || value.ar || value.tr || Object.values(value)[0] || '';
  };

  const fetchInitData = async () => {
    try {
      setLoading(true);
      const [prodRes, catRes] = await Promise.all([
        productService.getProducts({ limit: 1000, includeInactive: true }),
        categoryService.getCategories(true)
      ]);
      setProducts(prodRes.data || prodRes.products || []);
      setCategories(catRes.data || []);
      setSelectedIds([]);
    } catch (error) {
      console.error('Error fetching data', error);
    } finally {
      setLoading(false);
    }
  };

  const printBarcodeLabel = (product) => {
    const name = getLocalizedValue(product?.name) || ui.unknown;
    const basePrice = product.salePrice || product.price;
    const labels = productLabels(product, {
      name,
      price: basePrice ? formatPrice(basePrice) : '',
      optionPrice: (variant) => formatPrice(variant.salePrice || basePrice || 0),
    });
    if (!labels.length) { toast.error(ui.barcodeMissing); return; }
    if (!printBarcodeLabels(labels, ui.barcodeLabel)) toast.error(ui.actionFailed);
  };

  useEffect(() => {
    fetchInitData();
  }, []);

  const handleDeleteClick = (id) => {
    setConfirmModal({ isOpen: true, type: 'delete', id, title: ui.deleteProduct, message: trashCopy.deleteConfirm || ui.deleteConfirm });
  };

  const handleDuplicateClick = (id) => {
    setConfirmModal({ isOpen: true, type: 'duplicate', id, title: ui.duplicateProduct, message: ui.duplicateConfirm });
  };

  const confirmAction = async () => {
    const { type, id } = confirmModal;
    setConfirmModal({ ...confirmModal, isOpen: false });

    try {
      if (type === 'delete') {
        await productService.deleteProduct(id);
        toast.success(trashCopy.deleted || ui.productDeleted);
      } else if (type === 'duplicate') {
        await productService.duplicateProduct(id);
        toast.success(ui.productDuplicated);
      } else if (type === 'bulk') {
        setLoading(true);
        await productService.bulkAction({
          action: bulkActionType,
          productIds: selectedIds,
          data: bulkData ? {
            categoryId: bulkActionType === 'UPDATE_CATEGORY' ? bulkData : undefined,
            isFeatured: bulkActionType === 'MARK_FEATURED' ? bulkData === 'true' : undefined,
            isActive: bulkActionType === 'ENABLE_DISABLE' ? bulkData === 'true' : undefined
          } : {}
        });
        setBulkActionType('');
        setBulkData('');
        toast.success(ui.bulkDone);
        setLoading(false);
      }
      fetchInitData();
    } catch (error) {
      console.error('Action error', error);
      toast.error(error.response?.data?.message || ui.actionFailed);
      setLoading(false);
    }
  };

  const toggleStatus = async (id, field, currentValue) => {
    try {
      await productService.updateProduct(id, { [field]: !currentValue });
      toast.success(ui.statusUpdated);
      fetchInitData();
    } catch (error) {
      console.error('Action error', error);
      toast.error(ui.statusUpdateFailed);
    }
  };

  const handleSelectAll = (e, visible) => {
    if (e.target.checked) setSelectedIds(visible.map((p) => p._id));
    else setSelectedIds([]);
  };

  const handleSelectOne = (id) => {
    if (selectedIds.includes(id)) setSelectedIds(selectedIds.filter((itemId) => itemId !== id));
    else setSelectedIds([...selectedIds, id]);
  };

  const handleBulkSubmit = async () => {
    if (!bulkActionType) return toast.error(ui.selectAction);
    if (selectedIds.length === 0) return toast.error(ui.selectOne);
    if (bulkActionType === 'UPDATE_CATEGORY' && !bulkData) return toast.error(ui.selectTargetCategory);

    setConfirmModal({
      isOpen: true,
      type: 'bulk',
      id: null,
      title: ui.confirmBulk,
      message: bulkActionType === 'DELETE'
        ? `${trashCopy.bulkDeleteConfirm} (${selectedIds.length} ${ui.productsWord})`
        : `${ui.executeBulk} ${bulkActionType} ${selectedIds.length} ${ui.productsWord}?`
    });
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-serif text-black">{t?.products?.title || 'Enterprise Product Registry'}</h1>
        <div className="flex flex-wrap gap-2">
          <Link to="/admin/products/trash" className="border border-gray-300 text-gray-700 px-5 py-2 text-sm font-medium tracking-wide hover:bg-gray-50 transition-colors">
            {trashCopy.trash}
          </Link>
          <Link to="/admin/products/add?storeOnly=1" className="border border-[#b4480a] text-[#b4480a] px-5 py-2 text-sm font-medium tracking-wide hover:bg-[#fff1e6] transition-colors">
            {extra.addStore}
          </Link>
          <Link to="/admin/products/add" className="bg-black text-white px-6 py-2 text-sm font-medium tracking-wide hover:bg-gold transition-colors shadow-sm">
            {t?.products?.addProduct || 'Add New Product'}
          </Link>
        </div>
      </div>

      <section className="mb-6 rounded-lg border border-[#f3c9a4] bg-[#fff8f1] p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-bold text-[#7a2e05]">{extra.dealTitle}</h2>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={deal.enabled} onChange={() => saveDeal({ enabled: !deal.enabled })} className="sr-only peer" />
            <div className="w-10 h-5 bg-gray-300 rounded-full peer peer-checked:after:translate-x-5 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#e8590c] relative"></div>
            <span className={`text-sm font-semibold ${deal.enabled ? 'text-[#c2410c]' : 'text-gray-500'}`}>{deal.enabled ? extra.dealOn : extra.dealOff}</span>
          </label>
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-[1fr_220px_auto] items-end">
          <label className="text-sm text-gray-700">{extra.dealPick}
            <select value={deal.product} onChange={(e) => setDeal({ ...deal, product: e.target.value })} className="mt-1 w-full border border-gray-300 p-2 text-sm bg-white">
              <option value="">{extra.dealAuto}</option>
              {products.filter((p) => p.isActive && !p.storeOnly).map((p) => <option key={p._id} value={p._id}>{getLocalizedValue(p.name)}{p.salePrice > 0 && p.salePrice < p.price ? ' · -' + Math.round((1 - p.salePrice / p.price) * 100) + '%' : ''}</option>)}
            </select>
          </label>
          <label className="text-sm text-gray-700">{extra.dealEnds}
            <input type="datetime-local" value={deal.endsAt} onChange={(e) => setDeal({ ...deal, endsAt: e.target.value })} className="mt-1 w-full border border-gray-300 p-2 text-sm bg-white" />
          </label>
          <button type="button" onClick={() => saveDeal({})} className="bg-[#e8590c] text-white px-6 py-2 text-sm font-semibold hover:bg-[#c2410c]">{extra.dealSave}</button>
        </div>
        {dealProduct && !(dealProduct.salePrice > 0 && dealProduct.salePrice < dealProduct.price) ? <p className="mt-2 text-xs text-[#9a3412]">{extra.dealNoSale}</p> : null}
      </section>

      <div className="bg-white shadow-sm border border-gray-100 rounded overflow-hidden">
        <div className="p-4 border-b border-gray-100 bg-gray-50 flex flex-col xl:flex-row justify-between items-stretch xl:items-center gap-4">
          <div className="flex flex-wrap items-center gap-4 w-full xl:w-auto">
            <span className="text-sm font-medium text-gray-700">{selectedIds.length} {ui.selected}</span>

            <select value={bulkActionType} onChange={(e) => { setBulkActionType(e.target.value); setBulkData(''); }} className="border border-gray-300 p-2 text-sm focus:outline-none focus:border-black bg-white disabled:opacity-50" disabled={selectedIds.length === 0}>
              <option value="">-- {t?.common?.actions || ui.bulkActions} --</option>
              <option value="DELETE">{t?.common?.delete || 'Delete'} {ui.selected}</option>
              <option value="UPDATE_CATEGORY">{ui.changeCategory}</option>
              <option value="MARK_FEATURED">{ui.markFeatured}</option>
              <option value="ENABLE_DISABLE">{ui.enableDisable}</option>
            </select>

            {bulkActionType === 'UPDATE_CATEGORY' && (
              <select value={bulkData} onChange={(e) => setBulkData(e.target.value)} className="border border-gray-300 p-2 text-sm focus:outline-none bg-white">
                <option value="">{ui.selectCategory}</option>
                {categories.map((c) => <option key={c._id} value={c._id}>{getLocalizedValue(c.name)}</option>)}
              </select>
            )}
            {bulkActionType === 'MARK_FEATURED' && (
              <select value={bulkData} onChange={(e) => setBulkData(e.target.value)} className="border border-gray-300 p-2 text-sm focus:outline-none bg-white">
                <option value="">{ui.selectStatus}</option>
                <option value="true">{ui.featureOn}</option>
                <option value="false">{ui.featureOff}</option>
              </select>
            )}
            {bulkActionType === 'ENABLE_DISABLE' && (
              <select value={bulkData} onChange={(e) => setBulkData(e.target.value)} className="border border-gray-300 p-2 text-sm focus:outline-none bg-white">
                <option value="">{ui.selectStatus}</option>
                <option value="true">{ui.enableActive}</option>
                <option value="false">{ui.disableHidden}</option>
              </select>
            )}

            {bulkActionType && (
              <button onClick={handleBulkSubmit} className="bg-black text-white px-4 py-1.5 text-xs uppercase font-bold tracking-wider hover:bg-gold transition-colors">{t?.common?.save || ui.executeBulk}</button>
            )}
          </div>

          <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2 w-full xl:w-auto">
            <select aria-label={catalogLabel} value={catalog} onChange={e => { setCatalog(e.target.value); setSelectedIds([]); setCurrentPage(1); }} className="border p-2 text-sm">
              <option value="">{catalogLabel}</option><option value="aram">{{ ar: 'ضمن أقسام المتجر', en: 'In store sections', tr: 'Mağaza bölümlerinde' }[language]}</option>
              <option value="archive">{{ ar: 'خارج الأقسام (منتجات قديمة)', en: 'Outside sections (old products)', tr: 'Bölüm dışı (eski ürünler)' }[language]}</option>
            </select>
            <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} className="border border-gray-300 p-2 text-sm focus:outline-none focus:border-black bg-white">
              <option value="">{ui.allCategories}</option>
              {categories.map((c) => <option key={c._id} value={c._id}>{getLocalizedValue(c.name)}</option>)}
            </select>

            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="border border-gray-300 p-2 text-sm focus:outline-none focus:border-black bg-white">
              <option value="">{ui.allStatuses}</option>
              <option value="active">{ui.activeOnly}</option>
              <option value="inactive">{ui.inactiveOnly}</option>
              <option value="featured">{ui.featuredOnly}</option>
              <option value="storeOnly">{extra.storeOnlyFilter}</option>
            </select>

            <select value={filterStock} onChange={(e) => { setFilterStock(e.target.value); setCurrentPage(1); }} className="border border-gray-300 p-2 text-sm focus:outline-none focus:border-black bg-white">
              <option value="">{ui.allStock}</option>
              <option value="in_stock">{ui.inStock}</option>
              <option value="out_of_stock">{ui.outOfStock}</option>
              <option value="low_stock">{ui.lowStock}</option>
            </select>

            <input type="text" value={searchQuery} onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }} placeholder={t?.common?.search || ui.searchByName} className="w-full sm:w-64 sm:flex-1 xl:flex-none border border-gray-300 p-2 text-sm focus:outline-none focus:border-black" />
          </div>
        </div>

        {(() => {
          let filteredProducts = products.filter((p) => {
            if (catalog && catalog !== (catalogSection(p) ? 'aram' : 'archive')) return false;
            const nameStr = getLocalizedValue(p.name).toLowerCase();
            const matchesSearch = nameStr.includes(searchQuery.toLowerCase());
            const matchesCategory = filterCategory ? (p.category?._id === filterCategory || p.category === filterCategory) : true;

            let matchesStatus = true;
            if (filterStatus === 'active') matchesStatus = p.isActive;
            if (filterStatus === 'inactive') matchesStatus = !p.isActive;
            if (filterStatus === 'featured') matchesStatus = p.isFeatured;
            if (filterStatus === 'storeOnly') matchesStatus = !!p.storeOnly;

            let matchesStock = true;
            const quantities = p.variants?.length ? p.variants.map(v => v.stock) : [p.stock || 0];
            matchesStock = quantities.some(count => matchesStockCount(count, filterStock));

            return matchesSearch && matchesCategory && matchesStatus && matchesStock;
          });

          filteredProducts.sort((a, b) => {
            let valA; let valB;
            switch (sortField) {
              case 'name':
                valA = getLocalizedValue(a.name).toLowerCase();
                valB = getLocalizedValue(b.name).toLowerCase();
                if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
                if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
                return 0;
              case 'price':
                valA = a.salePrice ? a.salePrice : a.price;
                valB = b.salePrice ? b.salePrice : b.price;
                return sortOrder === 'asc' ? valA - valB : valB - valA;
              case 'stock':
                valA = a.variants?.length > 0 ? a.stockControl?.totalStock || 0 : a.stock || 0;
                valB = b.variants?.length > 0 ? b.stockControl?.totalStock || 0 : b.stock || 0;
                return sortOrder === 'asc' ? valA - valB : valB - valA;
              case 'createdAt':
              default:
                valA = new Date(a.createdAt).getTime();
                valB = new Date(b.createdAt).getTime();
                return sortOrder === 'asc' ? valA - valB : valB - valA;
            }
          });

          const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
          const paginatedProducts = filteredProducts.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

          const handleSort = (field) => {
            if (sortField === field) setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
            else {
              setSortField(field);
              setSortOrder('asc');
            }
          };

          const SortIcon = ({ field }) => {
            if (sortField !== field) return <span className="ml-1 text-[#d5c4ae]">↕</span>;
            return <span className="ml-1 text-[#f6d38a]">{sortOrder === 'asc' ? '↑' : '↓'}</span>;
          };

          return (
            <div className="overflow-x-auto">
              {loading ? (
                <Loader />
              ) : (
                <>
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#231b33] text-xs uppercase tracking-[0.22em] shadow-sm">
                        <th className="w-10 rounded-tl-sm px-4 py-4 text-center text-[#f3f7fc]"><input type="checkbox" onChange={e => handleSelectAll(e, paginatedProducts)} checked={paginatedProducts.length > 0 && paginatedProducts.every(p => selectedIds.includes(p._id))} className="h-4 w-4 accent-[#1D6FE0]" /></th>
                        <th className="px-4 py-4 font-semibold text-[#f3f7fc]">{t?.common?.image || 'Image'}</th>
                        <th className="cursor-pointer select-none px-6 py-4 font-semibold text-[#f3f7fc] transition-colors hover:bg-white/10" onClick={() => handleSort('name')}>{t?.products?.title || 'Product'} {ui.productDetails} <SortIcon field="name" /></th>
                        <th className="hidden px-6 py-4 font-semibold text-[#f3f7fc] xl:table-cell">{t?.common?.category || 'Category'}</th>
                        <th className="cursor-pointer select-none px-6 py-4 font-semibold text-[#f3f7fc] transition-colors hover:bg-white/10" onClick={() => handleSort('price')}>{t?.common?.price || 'Price'} <SortIcon field="price" /></th>
                        <th className="cursor-pointer select-none px-6 py-4 font-semibold text-[#f3f7fc] transition-colors hover:bg-white/10" onClick={() => handleSort('stock')}>{ui.stock} <SortIcon field="stock" /></th>
                        <th className="hidden cursor-pointer select-none px-6 py-4 font-semibold text-[#f3f7fc] transition-colors hover:bg-white/10 xl:table-cell" onClick={() => handleSort('createdAt')}>{ui.date} <SortIcon field="createdAt" /></th>
                        <th className="px-6 py-4 font-semibold text-[#f3f7fc]">{t?.common?.status || 'Status'}</th>
                        <th className="sticky end-0 z-[1] rounded-tr-sm bg-[#231b33] px-6 py-4 text-right font-semibold text-[#f3f7fc]">{t?.common?.actions || 'Actions'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {paginatedProducts.length > 0 ? paginatedProducts.map((product, index) => {
                        const name = getLocalizedValue(product.name) || ui.unknown;
                        const categoryName = getLocalizedValue(product.category?.name) || ui.uncategorized;
                        const productFallbackImage = getProductFallbackImage(product);
                        const resolvedImage = resolveProductImage(product, productFallbackImage);
                        const cacheKey = product.updatedAt ? new Date(product.updatedAt).getTime() : Date.now();
                        const imageSrc = resolvedImage.includes('/placeholder.svg')
                          ? resolvedImage
                          : `${resolvedImage}${resolvedImage.includes('?') ? '&' : '?'}v=${cacheKey}`;
                        const totalStock = product.variants?.length > 0 ? (product.stockControl?.totalStock || 0) : (product.stock || 0);
                        const stockTone = totalStock <= 0 ? 'text-red-600' : totalStock <= 2 ? 'text-amber-600' : 'text-green-600';
                        const stockNotice = totalStock <= 0 ? ui.outOfStockLabel : totalStock <= 2 ? ui.lowStockLabel : ui.readyLabel;

                        return (
                          <tr key={product._id} className={`${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'} hover:bg-gray-100 transition-colors`}>
                            <td className="px-4 py-4 text-center"><input type="checkbox" checked={selectedIds.includes(product._id)} onChange={() => handleSelectOne(product._id)} className="w-4 h-4 accent-[#1D6FE0]" /></td>
                            <td className="px-4 py-4">
                              <div className="flex h-16 w-16 items-center justify-center rounded-xl border border-gray-200 bg-white p-1 shadow-sm">
                                <img
                                  loading="lazy"
                                  src={imageSrc}
                                  alt={name}
                                  className="max-h-full max-w-full object-contain"
                                  onError={(event) => {
                                    event.currentTarget.src = productFallbackImage;
                                  }}
                                />
                              </div>
                            </td>
                            <td className="px-6 py-4 text-sm font-medium text-black">
                              <div className="flex items-center gap-2 mb-1">
                                {name}
                                {product.badges?.map((b) => <span key={b} className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-gray-800 text-white">{BADGE_NAMES[language]?.[b] || b}</span>)}
                              </div>
                              <div className="text-xs text-gray-500 font-mono tracking-tight">{product.sku}</div>
                              {product.specs?.barcode ? (
                                <div className="mt-1 text-[11px] text-[#52637d] font-mono">{ui.barcodeValue}: {product.specs.barcode}</div>
                              ) : null}
                            </td>
                            <td className="hidden px-6 py-4 text-sm text-gray-600 xl:table-cell">{categoryName}</td>
                            <td className="px-6 py-4 text-sm font-medium text-black">
                              {formatPrice(product.salePrice ? product.salePrice : product.price)}
                              {product.salePrice && <span className="block text-xs line-through text-gray-400 font-normal">{formatPrice(product.price)}</span>}
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-600">
                              {product.variants?.length > 0 ? (
                                <div className="flex flex-col">
                                  <span className="font-semibold text-blue-600">{variantsText(product.variants.length)}</span>
                                  <span className={`text-xs font-bold ${stockTone}`}>{language === 'ar' ? `${pcsText(totalStock)} إجمالًا` : `${totalStock} ${ui.pcsTotal}`}</span>
                                  <details><summary className="cursor-pointer">{ui.variants} ({product.variants.length})</summary>
                                    {product.variants.filter(v => matchesStockCount(v.stock, filterStock)).map(v => <div key={v._id || v.sku} className="border-t py-1 text-xs">
                                      {v.color} · {v.size} · {formatPrice(v.salePrice || product.salePrice || product.price)} · <strong>{pcsText(v.stock)}</strong>
                                    </div>)}
                                  </details>
                                  <span className={`text-[11px] font-medium ${stockTone}`}>{stockNotice}</span>
                                </div>
                              ) : (
                                <div className="flex flex-col">
                                  <span className={`font-bold ${stockTone}`}>{pcsText(totalStock)}</span>
                                  <span className={`text-[11px] font-medium ${stockTone}`}>{stockNotice}</span>
                                </div>
                              )}
                            </td>
                            <td className="hidden px-6 py-4 text-sm text-gray-500 whitespace-nowrap xl:table-cell">{new Date(product.createdAt).toLocaleDateString()}</td>
                            <td className="px-6 py-4 text-sm">
                              <div className="flex flex-col gap-2">
                                <label className="flex items-center gap-2 cursor-pointer">
                                  <input type="checkbox" checked={product.isActive} onChange={() => toggleStatus(product._id, 'isActive', product.isActive)} className="sr-only peer" />
                                  <div className="w-8 h-4 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-green-500 relative"></div>
                                  <span className={`text-xs font-medium ${product.isActive ? 'text-green-700' : 'text-gray-500'}`}>{product.isActive ? ui.active : ui.hidden}</span>
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                  <input type="checkbox" checked={product.isFeatured} onChange={() => toggleStatus(product._id, 'isFeatured', product.isFeatured)} className="sr-only peer" />
                                  <div className="w-8 h-4 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-gold relative"></div>
                                  <span className={`text-xs font-medium ${product.isFeatured ? 'text-gold' : 'text-gray-500'}`}>{product.isFeatured ? ui.featured : ui.standard}</span>
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                  <input type="checkbox" checked={!!product.storeOnly} onChange={() => toggleStatus(product._id, 'storeOnly', !!product.storeOnly)} className="sr-only peer" />
                                  <div className="w-8 h-4 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-[#b4480a] relative"></div>
                                  <span className={`text-xs font-medium ${product.storeOnly ? 'text-[#b4480a]' : 'text-gray-500'}`}>{product.storeOnly ? extra.storeOnly : extra.online}</span>
                                </label>
                                {product.isActive && !product.storeOnly ? (deal.product === product._id
                                  ? <span className="text-xs font-bold text-[#c2410c]">{extra.isDeal}</span>
                                  : <button type="button" onClick={() => saveDeal({ product: product._id, enabled: true })} className="text-start text-xs font-semibold text-[#c2410c] underline-offset-2 hover:underline">{extra.makeDeal}</button>) : null}
                              </div>
                            </td>
                            <td className="sticky end-0 z-[1] bg-white px-6 py-4 text-sm text-right space-x-2 shadow-[0_0_12px_rgba(15,42,77,0.08)] xl:shadow-none">
                              <button onClick={() => printBarcodeLabel(product)} className="border border-[#0f2a4d] bg-white px-3 py-1.5 text-xs font-bold tracking-wide text-[#0f2a4d] shadow-sm transition-colors hover:bg-[#eef4fb] rounded-sm align-middle">
                                {ui.printBarcode}
                              </button>
                              <button onClick={() => handleDuplicateClick(product._id)} className="bg-emerald-600 text-white px-3 py-1.5 rounded-sm hover:bg-emerald-700 text-xs font-bold uppercase tracking-wide shadow-sm transition-colors border-none align-middle">{ui.duplicate}</button>
                              <Link to={`/admin/products/edit/${product._id}`} className="inline-block bg-blue-600 text-white px-3 py-1.5 rounded-sm hover:bg-blue-700 text-xs font-bold uppercase tracking-wide shadow-sm transition-colors border-none align-middle">{t?.common?.edit || 'Edit'}</Link>
                              <button onClick={() => handleDeleteClick(product._id)} className="bg-red-600 text-white px-3 py-1.5 rounded-sm hover:bg-red-700 text-xs font-bold uppercase tracking-wide shadow-sm transition-colors border-none align-middle">{t?.common?.delete || 'Delete'}</button>
                            </td>
                          </tr>
                        );
                      }) : (
                        <tr><td colSpan="8" className="text-center py-6 text-gray-500">{ui.noProducts}</td></tr>
                      )}
                    </tbody>
                  </table>

                  {totalPages > 1 && (
                    <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 bg-gray-50">
                      <div className="text-sm text-gray-600">
                        {ui.showing} <span className="font-semibold text-brand">{((currentPage - 1) * itemsPerPage) + 1}</span> {ui.to} <span className="font-semibold text-brand">{Math.min(currentPage * itemsPerPage, filteredProducts.length)}</span> {ui.of} <span className="font-semibold text-brand">{filteredProducts.length}</span> {ui.results}
                      </div>
                      <div className="flex gap-2">
                        <button disabled={currentPage === 1} onClick={() => setCurrentPage((p) => p - 1)} className="px-3 py-1 bg-white border border-gray-300 rounded text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50">{ui.previous}</button>
                        <button disabled={currentPage === totalPages} onClick={() => setCurrentPage((p) => p + 1)} className="px-3 py-1 bg-white border border-gray-300 rounded text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50">{ui.next}</button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          );
        })()}
      </div>

      <ConfirmationModal isOpen={confirmModal.isOpen} onClose={() => setConfirmModal({ ...confirmModal, isOpen: false })} onConfirm={confirmAction} title={confirmModal.title} message={confirmModal.message} type={confirmModal.type === 'delete' ? 'danger' : 'warning'} confirmText={ui.confirm} />
    </div>
  );
};

export default ProductList;

import { catalogSection, matchesStock as matchesStockCount } from '../../../utils/catalog';
