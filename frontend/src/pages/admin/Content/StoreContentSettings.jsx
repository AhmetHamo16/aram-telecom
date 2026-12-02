import React, { useEffect, useState } from 'react';
import { contentService } from '../../../services/contentService';
import useLangStore from '../../../store/useLangStore';
import { policies } from '../../../utils/storeInfo';

const fields = [
  ['whatsapp','WhatsApp','WhatsApp','واتساب','tel'],
  ['phone','Phone','Telefon','الهاتف','tel'],
  ['email','Email','E-posta','البريد الإلكتروني','email'],
  ['instagram','Instagram','Instagram','إنستغرام','url'],
  ['tiktok','TikTok','TikTok','تيك توك','url'],
];
export default function StoreContentSettings() {
  const { language } = useLangStore();
  const tr = (ar,en,turkish) => ({ar,en,tr:turkish}[language] || en);
  const [lang,setLang] = useState(language);
  const [data,setData] = useState(null);
  const [changes,setChanges] = useState({});
  const [busy,setBusy] = useState(false);
  const [status,setStatus] = useState('');
  const [attempt,retry] = useState(0);
  useEffect(() => {
    let active = true;
    contentService.getContent().then(res => {
      if (active) { setData(res.data.contactInfo || {}); setStatus(''); }
    }).catch(() => { if (active) setStatus('error'); });
    return () => { active = false; };
  },[attempt]);
  const change = (key,value,localized) => {
    setChanges(prev => ({...prev,[key]:localized ? {...prev[key],[lang]:value} : value}));
    setStatus('');
  };
  const save = async event => {
    event.preventDefault();
    setBusy(true);
    try {
      const payload = new FormData();
      payload.append('contactInfo',JSON.stringify(changes));
      const res = await contentService.updateContent(payload);
      setData(res.data.contactInfo); setChanges({}); setStatus('saved');
      window.dispatchEvent(new Event('aram-content-updated'));
    } catch { setStatus('error'); } finally { setBusy(false); }
  };
  const texts = [
    ['storeIntro',{ar:'عن ARAM',en:'About ARAM',tr:'ARAM hakkında'}],
    ['address',{ar:'العنوان',en:'Address',tr:'Adres'}], ...policies,
  ];
  return <main className="mx-auto max-w-4xl p-4">
    <h1 className="mb-6 text-2xl font-bold">{tr('بيانات ARAM وسياسات المتجر','ARAM store information and policies','ARAM mağaza bilgileri ve politikaları')}</h1>
    {status === 'error' && <p role="alert">{tr('تعذّر الاتصال بالخادم','Could not reach the server','Sunucuya ulaşılamadı')}</p>}
    {!data ? <button disabled={status !== 'error'} onClick={() => retry(n=>n+1)}>{status === 'error' ? tr('إعادة المحاولة','Retry','Tekrar dene') : tr('جار التحميل…','Loading…','Yükleniyor…')}</button> :
      <form onSubmit={save}><fieldset disabled={busy} className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">{fields.map(([key,en,turkish,ar,type]) =>
          <label key={key}>{tr(ar,en,turkish)}<input type={type} dir="ltr" className="mt-1 block w-full rounded border p-2" value={changes[key] ?? data[key] ?? ''} onChange={e=>change(key,e.target.value,false)}/></label>)}</div>
        <label>{tr('لغة النص','Content language','İçerik dili')} <select value={lang} onChange={e=>setLang(e.target.value)}>{['ar','tr','en'].map(l=><option key={l}>{l}</option>)}</select></label>
        {texts.map(([key,label])=><label key={key} className="block">{label[language]}<textarea dir={lang==='ar'?'rtl':'ltr'} className="mt-1 block w-full rounded border p-2" rows="2" value={changes[key]?.[lang] ?? data[key]?.[lang] ?? ''} onChange={e=>change(key,e.target.value,true)}/></label>)}
        <button disabled={!Object.keys(changes).length} className="rounded bg-blue-800 px-5 py-2 text-white disabled:opacity-50">{tr('حفظ التغييرات','Save changes','Değişiklikleri kaydet')}</button>
        {status==='saved' && <p role="status">{tr('تم الحفظ','Saved','Kaydedildi')}</p>}
      </fieldset></form>}
  </main>;
}
