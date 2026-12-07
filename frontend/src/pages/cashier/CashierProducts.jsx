import React, { useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import useLangStore from '../../store/useLangStore';
import { productService } from '../../services/productService';
import { categoryService } from '../../services/categoryService';
import { cashierService, STOCK_OUT_REASONS, tl } from '../../services/cashierService';
import { generateBarcode, isValidBarcode, normalizeBarcode, printBarcodeLabels, productLabels } from '../../utils/barcode';
import StockOutLog from '../../components/admin/StockOutLog';
import { STOCK_TEXT } from '../../components/admin/stockOutText';

const TEXT = {
  ar: {
    title: 'منتجات المحل', subtitle: 'كل ما تضيفه من هنا يبقى للمحل فقط ولا يظهر في المتجر الإلكتروني.',
    add: 'إضافة منتج للمحل', search: 'ابحث بالاسم أو الباركود', all: 'كل المنتجات', shopOnly: 'للمحل فقط', online: 'على المتجر',
    name: 'المنتج', category: 'القسم', stock: 'الكمية', price: 'السعر', actions: '',
    edit: 'تعديل', out: 'إخراج', label: 'ملصق', onlineLocked: 'منتجات المتجر تُعدَّل من لوحة الإدارة',
    exportProducts: 'إكسل المنتجات والكميات', exportSales: 'إكسل مبيعات اليوم', salesDay: 'يوم المبيعات',
    tabs: { products: 'المنتجات', log: 'سجل الإخراج' },
    form: {
      newTitle: 'منتج جديد للمحل', editTitle: 'تعديل منتج المحل', nameAr: 'الاسم بالعربي', nameTr: 'الاسم بالتركي (اختياري)',
      category: 'القسم', pickCategory: 'اختر القسم', newCategory: '+ قسم جديد للمحل', categoryName: 'اسم القسم الجديد', saveCategory: 'إضافة القسم',
      brand: 'الماركة (اختياري)', price: 'سعر البيع', salePrice: 'سعر بعد الخصم (اختياري)', stock: 'الكمية', barcode: 'الباركود', generate: 'توليد',
      hasOptions: 'للمنتج ألوان أو سعات', color: 'اللون', size: 'السعة / الحجم', addOption: '+ لون أو خيار', remove: 'حذف',
      image: 'صورة (اختياري)', note: 'وصف قصير (اختياري)', save: 'حفظ', cancel: 'إلغاء', saving: 'جارٍ الحفظ…',
      shopOnlyNote: 'هذا المنتج للمحل فقط ولن يظهر في الموقع.',
    },
    stockOut: {
      title: 'إخراج بضاعة من المخزون', option: 'اللون / الخيار', qty: 'الكمية', reason: 'السبب', note: 'ملاحظة', notePlaceholder: 'مثلًا: الشاشة مكسورة',
      submit: 'إخراج من المخزون', available: 'المتوفر',
    },
    msg: {
      saved: 'تم حفظ المنتج', categoryAdded: 'تمت إضافة القسم', out: 'تم إخراج البضاعة وتسجيل العملية', noBarcode: 'لا يوجد باركود لهذا المنتج. عدّله وأضف باركود.',
      nameRequired: 'اكتب اسم المنتج', categoryRequired: 'اختر القسم', priceRequired: 'اكتب السعر', badBarcode: 'الباركود أحرف إنجليزية وأرقام فقط (من 4 إلى 32)',
      optionRequired: 'اكتب لون كل خيار', popup: 'اسمح بالنوافذ المنبثقة لتطبع',
    },
  },
  tr: {
    title: 'Mağaza ürünleri', subtitle: 'Buradan eklediğiniz her şey yalnızca mağazada kalır, online mağazada görünmez.',
    add: 'Mağazaya ürün ekle', search: 'Ad veya barkod ile ara', all: 'Tüm ürünler', shopOnly: 'Sadece mağaza', online: 'Online mağazada',
    name: 'Ürün', category: 'Kategori', stock: 'Stok', price: 'Fiyat', actions: '',
    edit: 'Düzenle', out: 'Çıkış', label: 'Etiket', onlineLocked: 'Online ürünler yönetim panelinden düzenlenir',
    exportProducts: 'Ürün ve stok Excel', exportSales: 'Günlük satış Excel', salesDay: 'Satış günü',
    tabs: { products: 'Ürünler', log: 'Çıkış kaydı' },
    form: {
      newTitle: 'Yeni mağaza ürünü', editTitle: 'Mağaza ürününü düzenle', nameAr: 'Arapça ad', nameTr: 'Türkçe ad (isteğe bağlı)',
      category: 'Kategori', pickCategory: 'Kategori seçin', newCategory: '+ Yeni mağaza kategorisi', categoryName: 'Yeni kategori adı', saveCategory: 'Kategori ekle',
      brand: 'Marka (isteğe bağlı)', price: 'Satış fiyatı', salePrice: 'İndirimli fiyat (isteğe bağlı)', stock: 'Stok', barcode: 'Barkod', generate: 'Oluştur',
      hasOptions: 'Ürünün renk veya kapasite seçenekleri var', color: 'Renk', size: 'Kapasite / boyut', addOption: '+ Renk veya seçenek', remove: 'Sil',
      image: 'Fotoğraf (isteğe bağlı)', note: 'Kısa açıklama (isteğe bağlı)', save: 'Kaydet', cancel: 'Vazgeç', saving: 'Kaydediliyor…',
      shopOnlyNote: 'Bu ürün yalnızca mağaza içindir, sitede görünmez.',
    },
    stockOut: {
      title: 'Stoktan ürün çıkışı', option: 'Renk / seçenek', qty: 'Adet', reason: 'Sebep', note: 'Not', notePlaceholder: 'Örn: ekran kırık',
      submit: 'Stoktan çıkar', available: 'Mevcut',
    },
    msg: {
      saved: 'Ürün kaydedildi', categoryAdded: 'Kategori eklendi', out: 'Ürün stoktan çıkarıldı ve kaydedildi', noBarcode: 'Bu ürünün barkodu yok. Düzenleyip barkod ekleyin.',
      nameRequired: 'Ürün adını yazın', categoryRequired: 'Kategori seçin', priceRequired: 'Fiyatı yazın', badBarcode: 'Barkod İngilizce harf ve rakam olmalı (4-32)',
      optionRequired: 'Her seçeneğin rengini yazın', popup: 'Yazdırmak için açılır pencerelere izin verin',
    },
  },
  en: {
    title: 'Shop products', subtitle: 'Everything you add here stays in the shop and never appears on the online store.',
    add: 'Add shop product', search: 'Search by name or barcode', all: 'All products', shopOnly: 'Shop only', online: 'On the online store',
    name: 'Product', category: 'Category', stock: 'Stock', price: 'Price', actions: '',
    edit: 'Edit', out: 'Take out', label: 'Label', onlineLocked: 'Online products are edited from the admin panel',
    exportProducts: 'Products & stock Excel', exportSales: "Day's sales Excel", salesDay: 'Sales day',
    tabs: { products: 'Products', log: 'Stock-out log' },
    form: {
      newTitle: 'New shop product', editTitle: 'Edit shop product', nameAr: 'Arabic name', nameTr: 'Turkish name (optional)',
      category: 'Category', pickCategory: 'Choose a category', newCategory: '+ New shop category', categoryName: 'New category name', saveCategory: 'Add category',
      brand: 'Brand (optional)', price: 'Price', salePrice: 'Discounted price (optional)', stock: 'Stock', barcode: 'Barcode', generate: 'Generate',
      hasOptions: 'This product has colours or sizes', color: 'Colour', size: 'Capacity / size', addOption: '+ Colour or option', remove: 'Remove',
      image: 'Photo (optional)', note: 'Short description (optional)', save: 'Save', cancel: 'Cancel', saving: 'Saving…',
      shopOnlyNote: 'This product is for the shop only and will not show on the website.',
    },
    stockOut: {
      title: 'Take goods out of stock', option: 'Colour / option', qty: 'Quantity', reason: 'Reason', note: 'Note', notePlaceholder: 'e.g. cracked screen',
      submit: 'Take out of stock', available: 'Available',
    },
    msg: {
      saved: 'Product saved', categoryAdded: 'Category added', out: 'Taken out of stock and logged', noBarcode: 'This product has no barcode. Edit it and add one.',
      nameRequired: 'Write the product name', categoryRequired: 'Choose a category', priceRequired: 'Write the price', badBarcode: 'Barcode must be English letters and digits (4-32)',
      optionRequired: 'Write the colour of every option', popup: 'Allow pop-ups to print',
    },
  },
};

const pickName = (field, language) => (field && typeof field === 'object' ? field[language] || field.ar || field.tr || field.en : field) || '';
const basePrice = (p) => (p.salePrice > 0 && p.salePrice < p.price ? p.salePrice : p.price) || 0;
const totalStock = (p) => (p.variants?.length ? p.variants.reduce((n, v) => n + Number(v.stock || 0), 0) : Number(p.stock || 0));
const errorText = (error) => error?.response?.data?.message || error?.message || 'Error';

const input = 'w-full rounded-xl border border-[#cad8ea] bg-white px-3 py-2.5 text-sm text-[#0f1f38] outline-none focus:border-[#3d7be0] focus:ring-2 focus:ring-[#3d7be0]/20';
const fieldLabel = 'mb-1 block text-xs font-semibold text-[#3d4f69]';

function Modal({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[300] flex items-start justify-center overflow-y-auto bg-[#0f1f38]/50 p-4 sm:items-center" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title} className="w-full max-w-2xl rounded-[1.5rem] bg-white p-5 shadow-2xl sm:p-6" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-[#0f1f38]">{title}</h2>
          <button type="button" onClick={onClose} className="rounded-full px-3 py-1 text-xl leading-none text-[#52637d] hover:bg-[#f3f7fc]" aria-label="×">×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

const emptyForm = () => ({
  nameAr: '', nameTr: '', category: '', brand: '', price: '', salePrice: '', stock: '1', barcode: '', note: '',
  hasOptions: false, options: [{ color: '', size: '', stock: '1', barcode: '' }], image: null,
});

function ProductForm({ product, categories, onCategoryAdded, onSaved, onClose, t }) {
  const f = t.form;
  const [form, setForm] = useState(() => {
    if (!product) return emptyForm();
    const variants = product.variants || [];
    return {
      nameAr: product.name?.ar || product.name?.en || '', nameTr: product.name?.tr || '',
      category: product.category?._id || product.category || '', brand: product.brand || product.specs?.brand || '',
      price: String(product.price ?? ''), salePrice: product.salePrice ? String(product.salePrice) : '',
      stock: String(product.stock ?? 0), barcode: product.specs?.barcode || '', note: product.description?.ar || '',
      hasOptions: variants.length > 0,
      options: variants.length ? variants.map((v) => ({ _id: v._id, sku: v.sku, color: v.color || '', size: v.size === 'Standard' ? '' : v.size || '', stock: String(v.stock ?? 0), barcode: v.barcode || '' })) : emptyForm().options,
      image: null,
    };
  });
  const [newCategory, setNewCategory] = useState(null);
  const [saving, setSaving] = useState(false);
  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));
  const setOption = (i, key, value) => setForm((prev) => ({ ...prev, options: prev.options.map((o, n) => (n === i ? { ...o, [key]: value } : o)) }));

  const addCategory = async () => {
    const name = String(newCategory || '').trim();
    if (!name) return;
    try {
      const res = await cashierService.createCategory(name);
      onCategoryAdded(res.data);
      set('category', res.data._id);
      setNewCategory(null);
      toast.success(t.msg.categoryAdded);
    } catch (error) {
      const existing = error?.response?.data?.data;
      if (existing?._id) { set('category', existing._id); setNewCategory(null); }
      toast.error(errorText(error));
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    const nameAr = form.nameAr.trim();
    const nameTr = form.nameTr.trim();
    if (!nameAr && !nameTr) return toast.error(t.msg.nameRequired);
    if (!form.category) return toast.error(t.msg.categoryRequired);
    if (!(Number(form.price) > 0)) return toast.error(t.msg.priceRequired);
    const codes = [form.barcode, ...(form.hasOptions ? form.options.map((o) => o.barcode) : [])].map(normalizeBarcode).filter(Boolean);
    if (codes.some((c) => !isValidBarcode(c))) return toast.error(t.msg.badBarcode);
    if (form.hasOptions && form.options.some((o) => !o.color.trim())) return toast.error(t.msg.optionRequired);

    const sku = product?.sku || `SHOP-${Date.now().toString(36).toUpperCase()}`;
    const name = { ar: nameAr || nameTr, tr: nameTr || nameAr, en: nameTr || nameAr };
    const note = form.note.trim() || name.ar;
    const data = new FormData();
    Object.entries(name).forEach(([lang, value]) => data.append(`name[${lang}]`, value));
    ['ar', 'tr', 'en'].forEach((lang) => data.append(`description[${lang}]`, note));
    data.append('category', form.category);
    data.append('brand', form.brand.trim());
    data.append('price', String(Number(form.price)));
    data.append('salePrice', form.salePrice && Number(form.salePrice) > 0 ? String(Number(form.salePrice)) : '');
    data.append('sku', sku);
    data.append('specs', JSON.stringify({ ...(product?.specs || {}), brand: form.brand.trim(), barcode: normalizeBarcode(form.barcode) }));
    if (form.hasOptions) {
      const variants = form.options.map((o, i) => ({
        ...(o._id && { _id: o._id }), color: o.color.trim(), size: o.size.trim() || 'Standard', sku: o.sku || `${sku}-${i + 1}`,
        stock: Math.max(0, Number(o.stock || 0)), barcode: normalizeBarcode(o.barcode),
      }));
      data.append('variants', JSON.stringify(variants));
      data.append('stock', String(variants.reduce((n, v) => n + v.stock, 0)));
    } else {
      data.append('variants', JSON.stringify([]));
      data.append('stock', String(Math.max(0, Number(form.stock || 0))));
    }
    if (form.image) data.append('images', form.image);

    setSaving(true);
    try {
      if (product) await cashierService.updateProduct(product._id, data);
      else await cashierService.createProduct(data);
      toast.success(t.msg.saved);
      onSaved();
    } catch (error) {
      toast.error(errorText(error));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-4">
      <p className="rounded-xl bg-[#fff6e5] px-3 py-2 text-xs font-semibold text-[#8a5300]">{f.shopOnlyNote}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <label><span className={fieldLabel}>{f.nameAr}</span><input className={input} value={form.nameAr} onChange={(e) => set('nameAr', e.target.value)} autoFocus /></label>
        <label><span className={fieldLabel}>{f.nameTr}</span><input className={input} value={form.nameTr} onChange={(e) => set('nameTr', e.target.value)} /></label>
      </div>

      <div>
        <span className={fieldLabel}>{f.category}</span>
        <div className="flex flex-col gap-2 sm:flex-row">
          <select className={input} value={form.category} onChange={(e) => set('category', e.target.value)}>
            <option value="">{f.pickCategory}</option>
            {categories.map((c) => <option key={c._id} value={c._id}>{c.name?.ar || c.name?.tr || c.name?.en}{c.storeOnly ? ` · ${t.shopOnly}` : ''}</option>)}
          </select>
          {newCategory === null && <button type="button" onClick={() => setNewCategory('')} className="shrink-0 rounded-xl border border-dashed border-[#3d7be0] px-3 py-2 text-sm font-semibold text-[#2456a6] hover:bg-[#eef4fd]">{f.newCategory}</button>}
        </div>
        {newCategory !== null && (
          <div className="mt-2 flex gap-2">
            <input className={input} placeholder={f.categoryName} value={newCategory} onChange={(e) => setNewCategory(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCategory(); } }} autoFocus />
            <button type="button" onClick={addCategory} className="shrink-0 rounded-xl bg-[#2456a6] px-4 text-sm font-semibold text-white">{f.saveCategory}</button>
            <button type="button" onClick={() => setNewCategory(null)} className="shrink-0 rounded-xl px-3 text-sm text-[#52637d]">{f.cancel}</button>
          </div>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <label><span className={fieldLabel}>{f.price}</span><input className={input} type="number" min="0" step="any" inputMode="decimal" value={form.price} onChange={(e) => set('price', e.target.value)} /></label>
        <label><span className={fieldLabel}>{f.salePrice}</span><input className={input} type="number" min="0" step="any" inputMode="decimal" value={form.salePrice} onChange={(e) => set('salePrice', e.target.value)} /></label>
        <label><span className={fieldLabel}>{f.brand}</span><input className={input} value={form.brand} onChange={(e) => set('brand', e.target.value)} /></label>
      </div>

      <label className="flex items-center gap-2 text-sm font-semibold text-[#0f1f38]">
        <input type="checkbox" className="h-4 w-4" checked={form.hasOptions} onChange={(e) => set('hasOptions', e.target.checked)} />{f.hasOptions}
      </label>

      {form.hasOptions ? (
        <div className="grid gap-2">
          {form.options.map((o, i) => (
            <div key={o._id || i} className="grid grid-cols-2 gap-2 rounded-xl border border-[#e3ebf5] p-2 sm:grid-cols-[1fr_1fr_5rem_1.4fr_auto]">
              <input className={input} placeholder={f.color} aria-label={f.color} value={o.color} onChange={(e) => setOption(i, 'color', e.target.value)} />
              <input className={input} placeholder={f.size} aria-label={f.size} value={o.size} onChange={(e) => setOption(i, 'size', e.target.value)} />
              <input className={input} type="number" min="0" placeholder={f.stock} aria-label={f.stock} value={o.stock} onChange={(e) => setOption(i, 'stock', e.target.value)} />
              <div className="flex gap-1">
                <input className={input} dir="ltr" placeholder={f.barcode} aria-label={f.barcode} value={o.barcode} onChange={(e) => setOption(i, 'barcode', e.target.value)} />
                <button type="button" onClick={() => setOption(i, 'barcode', generateBarcode())} className="shrink-0 rounded-xl border border-[#cad8ea] px-2 text-xs font-semibold text-[#2456a6]">{f.generate}</button>
              </div>
              <button type="button" disabled={form.options.length === 1 || Boolean(o._id && product)} onClick={() => set('options', form.options.filter((_, n) => n !== i))} className="rounded-xl px-2 text-xs font-semibold text-[#b42318] disabled:opacity-30">{f.remove}</button>
            </div>
          ))}
          <button type="button" onClick={() => set('options', [...form.options, { color: '', size: '', stock: '1', barcode: '' }])} className="justify-self-start rounded-xl border border-dashed border-[#3d7be0] px-3 py-2 text-sm font-semibold text-[#2456a6]">{f.addOption}</button>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-[8rem_1fr]">
          <label><span className={fieldLabel}>{f.stock}</span><input className={input} type="number" min="0" value={form.stock} onChange={(e) => set('stock', e.target.value)} /></label>
          <div>
            <span className={fieldLabel}>{f.barcode}</span>
            <div className="flex gap-2">
              <input className={input} dir="ltr" value={form.barcode} onChange={(e) => set('barcode', e.target.value)} />
              <button type="button" onClick={() => set('barcode', generateBarcode())} className="shrink-0 rounded-xl border border-[#cad8ea] px-3 text-sm font-semibold text-[#2456a6]">{f.generate}</button>
            </div>
          </div>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <label><span className={fieldLabel}>{f.note}</span><input className={input} value={form.note} onChange={(e) => set('note', e.target.value)} /></label>
        <label><span className={fieldLabel}>{f.image}</span><input className={`${input} py-2`} type="file" accept="image/*" onChange={(e) => set('image', e.target.files?.[0] || null)} /></label>
      </div>

      <div className="flex justify-end gap-2 pt-1">
        <button type="button" onClick={onClose} className="rounded-full border border-[#cad8ea] px-5 py-2.5 text-sm font-semibold text-[#0f1f38]">{f.cancel}</button>
        <button type="submit" disabled={saving} className="rounded-full bg-[#0f2a4d] px-6 py-2.5 text-sm font-semibold text-white disabled:opacity-60">{saving ? f.saving : f.save}</button>
      </div>
    </form>
  );
}

function StockOutForm({ product, language, onDone, onClose, t }) {
  const s = t.stockOut;
  const reasons = (STOCK_TEXT[language] || STOCK_TEXT.en).reasons;
  const variants = product.variants || [];
  const [variantId, setVariantId] = useState(() => variants.find((v) => v.stock > 0)?._id || variants[0]?._id || '');
  const [quantity, setQuantity] = useState('1');
  const [reason, setReason] = useState('damaged');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const available = variants.length ? Number(variants.find((v) => v._id === variantId)?.stock || 0) : Number(product.stock || 0);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      await cashierService.stockOut(product._id, { variantId: variantId || undefined, quantity: Number(quantity), reason, note });
      toast.success(t.msg.out);
      onDone();
    } catch (error) {
      toast.error(errorText(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-4">
      <p className="text-sm font-semibold text-[#0f1f38]">{pickName(product.name, language)}</p>
      {variants.length > 0 && (
        <label><span className={fieldLabel}>{s.option}</span>
          <select className={input} value={variantId} onChange={(e) => setVariantId(e.target.value)}>
            {variants.map((v) => <option key={v._id} value={v._id}>{[v.color, v.size !== 'Standard' ? v.size : ''].filter(Boolean).join(' · ')} — {s.available}: {v.stock}</option>)}
          </select>
        </label>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <label><span className={fieldLabel}>{s.qty} <span className="font-normal text-[#52637d]">({s.available}: {available})</span></span>
          <input className={input} type="number" min="1" max={available || undefined} value={quantity} onChange={(e) => setQuantity(e.target.value)} />
        </label>
        <label><span className={fieldLabel}>{s.reason}</span>
          <select className={input} value={reason} onChange={(e) => setReason(e.target.value)}>
            {STOCK_OUT_REASONS.map((r) => <option key={r} value={r}>{reasons[r]}</option>)}
          </select>
        </label>
      </div>
      <label><span className={fieldLabel}>{s.note}</span><input className={input} placeholder={s.notePlaceholder} value={note} required={reason === 'other'} onChange={(e) => setNote(e.target.value)} /></label>
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onClose} className="rounded-full border border-[#cad8ea] px-5 py-2.5 text-sm font-semibold text-[#0f1f38]">{t.form.cancel}</button>
        <button type="submit" disabled={busy || available < 1} className="rounded-full bg-[#b42318] px-6 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{s.submit}</button>
      </div>
    </form>
  );
}

const istanbulToday = () => new Date(Date.now() + 3 * 3600 * 1000).toISOString().slice(0, 10);

export default function CashierProducts() {
  const { language } = useLangStore();
  const t = TEXT[language] || TEXT.ar;
  const [tab, setTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState('all');
  const [editing, setEditing] = useState(null); // null | 'new' | product
  const [takingOut, setTakingOut] = useState(null);
  const [salesDay, setSalesDay] = useState(istanbulToday);
  const [logKey, setLogKey] = useState(0);

  const load = useCallback(async () => {
    try {
      const [p, c] = await Promise.all([
        productService.getProducts({ limit: 1000, pos: '1', includeInactive: 'true' }),
        categoryService.getCategories(true),
      ]);
      setProducts(p.data || p.products || []);
      setCategories((c.data || []).filter((cat) => cat.isActive !== false));
    } catch (error) {
      toast.error(errorText(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (scope === 'shop' && !p.storeOnly) return false;
      if (scope === 'online' && p.storeOnly) return false;
      if (!q) return true;
      const text = [...Object.values(p.name || {}), p.sku, p.brand, p.specs?.barcode, ...(p.variants || []).map((v) => `${v.barcode || ''} ${v.color || ''}`)].join(' ').toLowerCase();
      return text.includes(q);
    });
  }, [products, query, scope]);

  const printLabel = (p) => {
    const name = pickName(p.name, language);
    const labels = productLabels(p, { name, price: tl(basePrice(p)), optionPrice: (v) => tl(v.salePrice || basePrice(p)) });
    if (!labels.length) return toast.error(t.msg.noBarcode);
    if (!printBarcodeLabels(labels, name)) toast.error(t.msg.popup);
  };

  const download = (kind, params) => cashierService.download(kind, params).catch((error) => toast.error(errorText(error)));

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0f1f38]">{t.title}</h1>
          <p className="mt-1 text-sm text-[#52637d]">{t.subtitle}</p>
        </div>
        <button type="button" onClick={() => setEditing('new')} className="rounded-full bg-[#0f2a4d] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#163a68]">{t.add}</button>
      </header>

      <div className="flex flex-wrap items-center gap-2 rounded-[1.25rem] border border-[#d8e3f0] bg-white p-3">
        <button type="button" onClick={() => download('products')} className="rounded-full bg-[#1f7a4d] px-4 py-2 text-sm font-semibold text-white hover:bg-[#186a42]">{t.exportProducts}</button>
        <span className="mx-1 hidden h-6 w-px bg-[#e3ebf5] sm:block" />
        <label className="flex items-center gap-2 text-sm text-[#3d4f69]">{t.salesDay}
          <input type="date" value={salesDay} max={istanbulToday()} onChange={(e) => setSalesDay(e.target.value)} className="rounded-lg border border-[#cad8ea] px-2 py-1.5 text-sm text-[#0f1f38]" />
        </label>
        <button type="button" onClick={() => download('sales', { date: salesDay })} className="rounded-full bg-[#1f7a4d] px-4 py-2 text-sm font-semibold text-white hover:bg-[#186a42]">{t.exportSales}</button>
      </div>

      <div className="flex gap-2" role="tablist">
        {Object.entries(t.tabs).map(([key, label]) => (
          <button key={key} type="button" role="tab" aria-selected={tab === key} onClick={() => setTab(key)} className={`rounded-full px-5 py-2 text-sm font-semibold ${tab === key ? 'bg-[#5aa2ff] text-[#0f1f38]' : 'bg-white text-[#3d4f69] border border-[#d8e3f0]'}`}>{label}</button>
        ))}
      </div>

      {tab === 'log' ? <StockOutLog language={language} isCashier reloadKey={logKey} /> : (
        <section className="rounded-[1.5rem] border border-[#d8e3f0] bg-white p-4">
          <div className="flex flex-col gap-2 sm:flex-row">
            <input className={input} type="search" placeholder={t.search} value={query} onChange={(e) => setQuery(e.target.value)} />
            <select className={`${input} sm:max-w-[13rem]`} value={scope} onChange={(e) => setScope(e.target.value)}>
              <option value="all">{t.all}</option>
              <option value="shop">{t.shopOnly}</option>
              <option value="online">{t.online}</option>
            </select>
          </div>
          <div className="mt-4 overflow-x-auto">
            {loading ? <p className="py-8 text-center text-sm text-[#52637d]">…</p> : (
              <table className="w-full min-w-[600px] text-sm">
                <thead>
                  <tr className="border-b border-[#e3ebf5] text-xs text-[#52637d]">
                    {[t.name, t.category, t.stock, t.price, t.actions].map((h, i) => <th key={i} className="px-2 py-2 text-start font-semibold">{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((p) => {
                    const stock = totalStock(p);
                    return (
                      <tr key={p._id} className="border-b border-[#eef3f9] text-[#0f1f38]">
                        <td className="px-2 py-2.5">
                          <span className="font-semibold">{pickName(p.name, language)}</span>
                          <span className={`ms-2 rounded-full px-2 py-0.5 text-[11px] font-semibold ${p.storeOnly ? 'bg-[#fff1d6] text-[#8a5300]' : 'bg-[#e4f0ff] text-[#2456a6]'}`}>{p.storeOnly ? t.shopOnly : t.online}</span>
                          {p.variants?.length > 0 && <span className="block text-xs text-[#52637d]">{p.variants.map((v) => `${v.color}${v.size && v.size !== 'Standard' ? ` ${v.size}` : ''}: ${v.stock}`).join(' · ')}</span>}
                        </td>
                        <td className="px-2 py-2.5 text-[#52637d]">{pickName(p.category?.name, language)}</td>
                        <td className={`px-2 py-2.5 font-bold ${stock < 1 ? 'text-[#b42318]' : stock < 3 ? 'text-[#b45309]' : ''}`}>{stock}</td>
                        <td className="px-2 py-2.5 font-semibold">{tl(basePrice(p))}</td>
                        <td className="px-2 py-2.5">
                          <div className="flex flex-wrap justify-end gap-1.5">
                            <button type="button" disabled={!p.storeOnly} title={p.storeOnly ? undefined : t.onlineLocked} onClick={() => setEditing(p)} className="rounded-full border border-[#cad8ea] px-3 py-1.5 text-xs font-semibold text-[#0f1f38] hover:bg-[#f3f7fc] disabled:cursor-not-allowed disabled:opacity-40">{t.edit}</button>
                            <button type="button" disabled={stock < 1} onClick={() => setTakingOut(p)} className="rounded-full border border-[#f1c7c2] px-3 py-1.5 text-xs font-semibold text-[#b42318] hover:bg-[#fdf0ee] disabled:opacity-40">{t.out}</button>
                            <button type="button" onClick={() => printLabel(p)} className="rounded-full border border-[#cad8ea] px-3 py-1.5 text-xs font-semibold text-[#2456a6] hover:bg-[#eef4fd]">{t.label}</button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </section>
      )}

      {editing && (
        <Modal title={editing === 'new' ? t.form.newTitle : t.form.editTitle} onClose={() => setEditing(null)}>
          <ProductForm
            product={editing === 'new' ? null : editing}
            categories={categories}
            t={t}
            onCategoryAdded={(cat) => setCategories((prev) => [...prev, cat])}
            onSaved={() => { setEditing(null); load(); }}
            onClose={() => setEditing(null)}
          />
        </Modal>
      )}
      {takingOut && (
        <Modal title={t.stockOut.title} onClose={() => setTakingOut(null)}>
          <StockOutForm product={takingOut} language={language} t={t} onClose={() => setTakingOut(null)} onDone={() => { setTakingOut(null); setLogKey((k) => k + 1); load(); }} />
        </Modal>
      )}
    </div>
  );
}
