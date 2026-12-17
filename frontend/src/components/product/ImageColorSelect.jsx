const LABELS = {
  ar: { none: 'صورة عامة (بدون لون)', title: 'لون الصورة' },
  en: { none: 'General picture (no colour)', title: 'Picture colour' },
  tr: { none: 'Genel görsel (renksiz)', title: 'Görsel rengi' },
};

// Lets the admin say which colour a product picture shows.
export default function ImageColorSelect({ value, colors, onChange, language }) {
  const copy = LABELS[language] || LABELS.ar;
  const options = value && !colors.includes(value) ? [...colors, value] : colors;
  return (
    <select
      aria-label={copy.title}
      title={copy.title}
      value={value || ''}
      onChange={(e) => onChange(e.target.value)}
      className="mt-2 w-full border border-gray-300 bg-white p-2 text-xs focus:outline-none focus:border-black"
    >
      <option value="">{copy.none}</option>
      {options.map((c) => <option key={c} value={c}>{c}</option>)}
    </select>
  );
}
