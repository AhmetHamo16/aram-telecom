import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import Loader from '../../../components/shared/Loader';
import { productService } from '../../../services/productService';
import useTranslation from '../../../hooks/useTranslation';
import useCurrencyStore from '../../../store/useCurrencyStore';
import { getProductFallbackImage, resolveProductImage } from '../../../utils/assets';

const copy = {
  en: { title: 'Trash', back: 'Back to products', intro: 'Deleted products stay here for 30 days. Restore one to put it back exactly as it was.', empty: 'The trash is empty.', product: 'Product', deletedBy: 'Deleted by', deletedAt: 'Deleted on', purgeAt: 'Erased on', restore: 'Restore', restored: 'Product restored', failed: 'Could not restore the product', unknown: 'Unknown' },
  ar: { title: 'سلة المحذوفات', back: 'العودة إلى المنتجات', intro: 'المنتجات المحذوفة تبقى هنا 30 يومًا. استرجع أي منتج ليعود كما كان تمامًا.', empty: 'سلة المحذوفات فارغة.', product: 'المنتج', deletedBy: 'حذفه', deletedAt: 'تاريخ الحذف', purgeAt: 'يُحذف نهائيًا في', restore: 'استرجاع', restored: 'تم استرجاع المنتج', failed: 'تعذّر استرجاع المنتج', unknown: 'غير معروف' },
  tr: { title: 'Çöp kutusu', back: 'Ürünlere dön', intro: 'Silinen ürünler 30 gün burada kalır. Geri aldığınız ürün eskisi gibi geri gelir.', empty: 'Çöp kutusu boş.', product: 'Ürün', deletedBy: 'Silen', deletedAt: 'Silinme', purgeAt: 'Kalıcı silinme', restore: 'Geri al', restored: 'Ürün geri alındı', failed: 'Ürün geri alınamadı', unknown: 'Bilinmiyor' },
};

const ProductTrash = () => {
  const { language } = useTranslation('admin');
  const ui = copy[language] || copy.en;
  const formatPrice = useCurrencyStore((state) => state.formatPrice);
  const [items, setItems] = useState(null);
  const [busy, setBusy] = useState(null);

  const load = useCallback(() => {
    productService.getTrash()
      .then((res) => setItems(res.data || []))
      .catch(() => { setItems([]); toast.error(ui.failed); });
  }, [ui.failed]);

  useEffect(() => { load(); }, [load]);

  const restore = async (item) => {
    setBusy(item._id);
    try {
      await productService.restoreFromTrash(item._id);
      toast.success(ui.restored);
      setItems((list) => list.filter((x) => x._id !== item._id));
    } catch (error) {
      toast.error(error.response?.data?.message || ui.failed);
    } finally {
      setBusy(null);
    }
  };

  const date = (d) => new Date(d).toLocaleDateString(language === 'ar' ? 'ar' : language, { year: 'numeric', month: 'short', day: 'numeric' });
  const name = (item) => item.name?.[language] || item.name?.en || item.name?.ar || item.sku;

  if (items === null) return <Loader />;

  return (
    <div>
      <div className="flex flex-wrap justify-between items-center gap-3 mb-2">
        <h1 className="text-2xl font-serif text-black">{ui.title}</h1>
        <Link to="/admin/products" className="border border-gray-300 text-gray-700 px-5 py-2 text-sm font-medium hover:bg-gray-50 transition-colors">{ui.back}</Link>
      </div>
      <p className="text-sm text-gray-600 mb-6">{ui.intro}</p>

      {items.length === 0 ? (
        <div className="border border-gray-200 bg-white py-12 text-center text-gray-500">{ui.empty}</div>
      ) : (
        <div className="overflow-x-auto border border-gray-200 bg-white">
          <table className="w-full text-sm text-start">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-4 py-3 text-start font-medium">{ui.product}</th>
                <th className="px-4 py-3 text-start font-medium">{ui.deletedBy}</th>
                <th className="px-4 py-3 text-start font-medium">{ui.deletedAt}</th>
                <th className="px-4 py-3 text-start font-medium">{ui.purgeAt}</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item._id} className="border-t border-gray-100">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img src={resolveProductImage(item.image ? { images: [item.image] } : null)} alt="" className="w-12 h-12 object-cover rounded bg-gray-100" loading="lazy"
                        onError={(e) => { e.currentTarget.src = getProductFallbackImage(); }} />
                      <div>
                        <div className="font-medium text-black">{name(item)}</div>
                        <div className="text-xs text-gray-500" dir="ltr">{item.sku}{item.price ? ` · ${formatPrice(item.price)}` : ''}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-700">{item.deletedBy?.name || item.deletedBy?.email || ui.unknown}</td>
                  <td className="px-4 py-3 text-gray-700">{date(item.deletedAt)}</td>
                  <td className="px-4 py-3 text-gray-700">{date(item.purgeAt)}</td>
                  <td className="px-4 py-3 text-end">
                    <button type="button" disabled={busy === item._id} onClick={() => restore(item)}
                      className="bg-black text-white px-4 py-2 text-sm font-medium hover:bg-gold transition-colors disabled:opacity-50">
                      {ui.restore}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ProductTrash;
