import React, { useState } from 'react';
import { parseWarranty, warrantyValue } from '../../utils/warranty';

// Device-specific specification inputs shared by the add and edit product forms.
// Which extra fields appear depends on the catalog section and the item's condition.
const COPY = {
  en: {
    model: 'Model', modelHint: 'e.g. iPhone 15 Pro, Galaxy S24, PS5 Slim',
    warranty: 'Warranty', warrantyHint: 'Write the warranty terms',
    warrantyNone: 'No warranty', warrantyOfficial: 'Official warranty', warrantyStore: 'Store warranty', warrantyOther: 'Other (write it)', months: 'Months',
    batteryHealth: 'Battery health (%)', platform: 'Platform', edition: 'Edition',
    editionHint: 'Disc, Digital, Slim, Pro…', boxContents: 'In the box', boxHint: 'Charger, cable, original box…',
    origin: 'Country of origin', weight: 'Weight (kg)',
  },
  ar: {
    model: 'الموديل', modelHint: 'مثال: iPhone 15 Pro، Galaxy S24، PS5 Slim',
    warranty: 'الضمان', warrantyHint: 'اكتب شروط الضمان',
    warrantyNone: 'بدون ضمان', warrantyOfficial: 'ضمان رسمي', warrantyStore: 'ضمان المتجر', warrantyOther: 'غير ذلك (اكتبه)', months: 'عدد الأشهر',
    batteryHealth: 'صحة البطارية (%)', platform: 'المنصة', edition: 'الإصدار',
    editionHint: 'Disc، Digital، Slim، Pro…', boxContents: 'محتويات العلبة', boxHint: 'شاحن، كابل، العلبة الأصلية…',
    origin: 'بلد المنشأ', weight: 'الوزن (كغ)',
  },
  tr: {
    model: 'Model', modelHint: 'ör. iPhone 15 Pro, Galaxy S24, PS5 Slim',
    warranty: 'Garanti', warrantyHint: 'Garanti koşullarını yazın',
    warrantyNone: 'Garanti yok', warrantyOfficial: 'Resmi garanti', warrantyStore: 'Mağaza garantisi', warrantyOther: 'Diğer (yazın)', months: 'Ay',
    batteryHealth: 'Pil sağlığı (%)', platform: 'Platform', edition: 'Sürüm',
    editionHint: 'Disc, Digital, Slim, Pro…', boxContents: 'Kutu içeriği', boxHint: 'Şarj aleti, kablo, orijinal kutu…',
    origin: 'Menşe ülke', weight: 'Ağırlık (kg)',
  },
};

const PLATFORMS = ['PS5', 'PS4', 'PS VR2', 'PlayStation Portal', 'Nintendo Switch', 'Xbox Series X|S'];
const inputClass = 'w-full border border-gray-300 p-3 text-sm focus:outline-none focus:border-black';

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="block text-sm font-medium text-gray-700 mb-2">{label}</span>
      {children}
    </label>
  );
}

// Warranty is optional: the admin picks none / official / store (with months) or writes it.
function WarrantyField({ t, value, onChange }) {
  const parsed = parseWarranty(value);
  // Only an empty 'other' needs local state; every other choice is read from the stored text.
  const [otherOpen, setOtherOpen] = useState(false);
  const kind = value ? parsed.kind : (otherOpen ? 'other' : 'none');
  const emit = (next) => onChange({ target: { name: 'warranty', value: next } });
  const pickKind = (next) => {
    setOtherOpen(next === 'other');
    if (next === 'none' || next === 'other') emit('');
    else emit(warrantyValue(next, parsed.months || 12));
  };
  return (
    <div className="sm:col-span-2 lg:col-span-1">
      <Field label={t.warranty}>
        <select value={kind} onChange={(e) => pickKind(e.target.value)} className={inputClass}>
          <option value="none">{t.warrantyNone}</option>
          <option value="official">{t.warrantyOfficial}</option>
          <option value="store">{t.warrantyStore}</option>
          <option value="other">{t.warrantyOther}</option>
        </select>
      </Field>
      {(kind === 'official' || kind === 'store') && (
        <div className="mt-3">
          <Field label={t.months}>
            <input type="number" min="1" max="60" value={parsed.months || ''} onChange={(e) => emit(e.target.value ? warrantyValue(kind, e.target.value) : warrantyValue(kind, 1))} className={inputClass} />
          </Field>
        </div>
      )}
      {kind === 'other' && (
        <input type="text" value={value || ''} onChange={(e) => emit(e.target.value)} placeholder={t.warrantyHint} className={inputClass + ' mt-3'} />
      )}
    </div>
  );
}

export default function DeviceSpecFields({ language, form, onChange, section }) {
  const t = COPY[language] || COPY.en;
  const isUsed = section === 'used-phones' || ['used', 'refurbished'].includes(form.condition);
  const isGaming = section === 'playstation';

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      <Field label={t.model}>
        <input type="text" name="model" value={form.model || ''} onChange={onChange} placeholder={t.modelHint} className={inputClass} />
      </Field>
      <WarrantyField t={t} value={form.warranty} onChange={onChange} />
      {isUsed && (
        <Field label={t.batteryHealth}>
          <input type="number" min="0" max="100" name="batteryHealth" value={form.batteryHealth ?? ''} onChange={onChange} className={inputClass} />
        </Field>
      )}
      {isGaming && (
        <>
          <Field label={t.platform}>
            <input type="text" list="gaming-platforms" name="platform" value={form.platform || ''} onChange={onChange} className={inputClass} />
            <datalist id="gaming-platforms">{PLATFORMS.map((p) => <option key={p} value={p} />)}</datalist>
          </Field>
          <Field label={t.edition}>
            <input type="text" name="edition" value={form.edition || ''} onChange={onChange} placeholder={t.editionHint} className={inputClass} />
          </Field>
        </>
      )}
      <Field label={t.boxContents}>
        <input type="text" name="boxContents" value={form.boxContents || ''} onChange={onChange} placeholder={t.boxHint} className={inputClass} />
      </Field>
      <Field label={t.origin}>
        <input type="text" name="origin" value={form.origin || ''} onChange={onChange} className={inputClass} />
      </Field>
      <Field label={t.weight}>
        <input type="number" step="0.01" min="0" name="weight" value={form.weight || ''} onChange={onChange} className={inputClass} />
      </Field>
    </div>
  );
}
