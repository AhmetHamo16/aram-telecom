import React from 'react';
import {shopCopy} from '../../i18n/shop';
export default function ShopSpecFields({language,form,onChange}){
  const t=shopCopy[language]||shopCopy.en;
  return <div className="grid grid-cols-2 gap-3">{['storage','ram'].map(key=><label key={key}>{t[key]}<input className="block w-full border p-2" name={key} value={form[key]||''} placeholder="GB" onChange={onChange}/></label>)}
    <label>{t.condition}<select className="block w-full border p-2" name="condition" value={form.condition||''} onChange={onChange}><option value="">—</option>{['new','used'].map(k=><option key={k} value={k}>{t[k]}</option>)}</select></label>
    <label>{t.installment}<select className="block w-full border p-2" name="installment" value={form.installment||''} onChange={onChange}><option value="">—</option><option value="yes">{t.yes}</option><option value="no">{t.no}</option></select></label></div>;
}
