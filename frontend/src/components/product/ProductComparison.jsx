import React from 'react';
import { splitColors } from '../../utils/colors';
import useCurrencyStore from '../../store/useCurrencyStore';
import { effectivePrice } from '../../utils/pricing';

const conditionNames = {
  new: { ar: 'جديد', en: 'New', tr: 'Yeni' },
  used: { ar: 'مستعمل', en: 'Used', tr: 'İkinci el' },
  refurbished: { ar: 'مُجدَّد', en: 'Refurbished', tr: 'Yenilenmiş' },
};

export default function ProductComparison({ items, language, clear }) {
  const price = useCurrencyStore(s => s.formatPrice);
  const copy = {
    ar:['مقارنة المنتجات','إلغاء المقارنة','اختر المنتج الثاني','السعر','الماركة','الألوان','السعات والإصدارات','الحالة','التقييم'],
    en:['Compare products','Clear comparison','Select a second product','Price','Brand','Colors','Capacities and editions','Condition','Rating'],
    tr:['Ürün karşılaştırma','Karşılaştırmayı temizle','İkinci ürünü seç','Fiyat','Marka','Renkler','Kapasite ve sürüm','Durum','Puan'],
  }[language];
  const options = (values, variants, key) => [...new Set([...(values || []), ...(variants || []).map(v => v[key])].filter(v => v && v !== 'Standard'))].join(' / ');
  const fields = [p => price(effectivePrice(p)), p => p.brand || p.specs?.brand, p => options(splitColors(p.availableColors),p.variants,'color'),
    p => options(p.availableSizes,p.variants,'size'), p => conditionNames[p.condition || p.specs?.condition]?.[language] || p.condition, p => p.reviewCount ? Number(p.rating).toFixed(1) + ' / 5' : null];
  return <section className="aram-compare"><header><h2>{copy[0]}</h2><button onClick={clear}>{copy[1]}</button></header>
    <table><thead><tr><td></td>{items.map(p => <th scope="col" key={p._id}>{p.name?.[language] || p.name?.en}</th>)}{items.length === 1 && <th>{copy[2]}</th>}</tr></thead>
      <tbody>{fields.map((get,i) => <tr key={i}><th scope="row">{copy[i+3]}</th>{items.map(p => <td key={p._id}>{get(p) || '—'}</td>)}{items.length === 1 && <td>—</td>}</tr>)}</tbody></table></section>;
}
