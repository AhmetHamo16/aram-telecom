import React, { useEffect, useState } from 'react';
import { productService } from '../../services/productService';
import { catalogSection, phoneBrand } from '../../utils/catalog';
import ProductCard from './ProductCard';

const titles = { ar: 'الأجهزة المتوافقة', en: 'Compatible phones', tr: 'Uyumlu telefonlar' };
export function PhonePicker({ value, onChange, language }) {
  const [phones, setPhones] = useState([]);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    productService.getProducts({ includeInactive: true }).then(res => {
      if (active) setPhones(res.data.filter(p => ['phones', 'used-phones'].includes(catalogSection(p))));
    }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, []);
  return <fieldset><legend>{titles[language]}</legend>
    <div className="max-h-48 overflow-auto border p-3">
    {failed ? <p role="status">{{ ar: 'تعذّر تحميل الهواتف', en: 'Could not load phones', tr: 'Telefonlar yüklenemedi' }[language]}</p> : phones.length ? phones.map(p =>
      <label key={p._id} className="flex gap-2 py-1"><input type="checkbox" checked={value.includes(p._id)}
        onChange={e => onChange(e.target.checked ? [...value, p._id] : value.filter(id => id !== p._id))}/>
        {p.name?.[language] || p.name?.en} ({p.sku})</label>) : <p>{{ar:'لا توجد هواتف للاختيار',en:'No phones available',tr:'Telefon bulunamadı'}[language]}</p>}
    </div></fieldset>;
}

const ACCESSORY_SECTIONS = ['cases', 'chargers', 'audio', 'power-banks', 'accessories'];
const linkedTo = (product, phoneId) => (product.specs?.compatiblePhones || []).some((id) => String(id?._id || id) === String(phoneId));

// Accessories linked to this phone in the admin form first, then other accessories of the same brand.
export function CompatibleAccessories({ phone, language }) {
  const [items, setItems] = useState([]);
  useEffect(() => {
    let active = true;
    const brand = phoneBrand(phone).toLowerCase();
    productService.getProducts({ catalog: 1 }).then((res) => {
      if (!active) return;
      const accessories = (res.data || []).filter((p) => ACCESSORY_SECTIONS.includes(catalogSection(p)));
      const linked = accessories.filter((p) => linkedTo(p, phone._id));
      const sameBrand = brand ? accessories.filter((p) => !linked.includes(p) && phoneBrand(p).toLowerCase() === brand) : [];
      setItems([...linked, ...sameBrand].slice(0, 8));
    }).catch(() => { if (active) setItems([]); });
    return () => { active = false; };
  }, [phone]);
  return items.length > 0 && <section className="my-10">
    <h2 className="mb-4 text-2xl font-bold">{{ ar: 'إكسسوارات تناسب هاتفك', en: 'Accessories for this phone', tr: 'Bu telefona uygun aksesuarlar' }[language]}</h2>
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{items.map((p) => <ProductCard key={p._id} product={p} />)}</div>
  </section>;
}
