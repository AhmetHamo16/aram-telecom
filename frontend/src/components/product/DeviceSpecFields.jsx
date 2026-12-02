import React from 'react';

// Device-specific specification inputs shared by the add and edit product forms.
// Which extra fields appear depends on the catalog section and the item's condition.
const COPY = {
  en: {
    model: 'Model', modelHint: 'e.g. iPhone 15 Pro, Galaxy S24, PS5 Slim',
    warranty: 'Warranty', warrantyHint: 'e.g. 12 months store warranty',
    batteryHealth: 'Battery health (%)', platform: 'Platform', edition: 'Edition',
    editionHint: 'Disc, Digital, Slim, Pro…', boxContents: 'In the box', boxHint: 'Charger, cable, original box…',
    origin: 'Country of origin', weight: 'Weight (kg)',
  },
  ar: {
    model: 'الموديل', modelHint: 'مثال: iPhone 15 Pro، Galaxy S24، PS5 Slim',
    warranty: 'الضمان', warrantyHint: 'مثال: ضمان المتجر 12 شهرًا',
    batteryHealth: 'صحة البطارية (%)', platform: 'المنصة', edition: 'الإصدار',
    editionHint: 'Disc، Digital، Slim، Pro…', boxContents: 'محتويات العلبة', boxHint: 'شاحن، كابل، العلبة الأصلية…',
    origin: 'بلد المنشأ', weight: 'الوزن (كغ)',
  },
  tr: {
    model: 'Model', modelHint: 'ör. iPhone 15 Pro, Galaxy S24, PS5 Slim',
    warranty: 'Garanti', warrantyHint: 'ör. 12 ay mağaza garantisi',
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

export default function DeviceSpecFields({ language, form, onChange, section }) {
  const t = COPY[language] || COPY.en;
  const isUsed = section === 'used-phones' || ['used', 'refurbished'].includes(form.condition);
  const isGaming = section === 'playstation';

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      <Field label={t.model}>
        <input type="text" name="model" value={form.model || ''} onChange={onChange} placeholder={t.modelHint} className={inputClass} />
      </Field>
      <Field label={t.warranty}>
        <input type="text" name="warranty" value={form.warranty || ''} onChange={onChange} placeholder={t.warrantyHint} className={inputClass} />
      </Field>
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
