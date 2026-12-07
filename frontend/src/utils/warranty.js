// Warranty is stored as plain text in specs.warranty.
// The admin picker writes "Official 24-month" or "Store 12-month"; anything else is free text.
const PATTERN = /^\s*(official|store)?\s*(\d+)[\s-]*months?\s*$/i;

export const parseWarranty = (value) => {
  const text = String(value || '').trim();
  if (!text) return { kind: 'none', months: 0 };
  const m = PATTERN.exec(text);
  if (!m) return { kind: 'other', months: 0 };
  return { kind: (m[1] || 'store').toLowerCase(), months: Number(m[2]) };
};

export const warrantyValue = (kind, months) => `${kind === 'official' ? 'Official' : 'Store'} ${Math.max(1, Number(months) || 1)}-month`;

const arMonths = (n) => (n === 1 ? 'شهر واحد' : n === 2 ? 'شهران' : n >= 3 && n <= 10 ? `${n} أشهر` : `${n} شهرًا`);

// Text for the product page, in the shopper's language.
export const warrantyLabel = (value, language) => {
  const { kind, months } = parseWarranty(value);
  if (kind === 'none') return null;
  if (kind === 'other') return String(value).trim();
  const official = kind === 'official';
  if (language === 'ar') return `${official ? 'ضمان رسمي' : 'ضمان المتجر'} ${arMonths(months)}`;
  if (language === 'tr') return `${official ? 'Resmi garanti' : 'Mağaza garantisi'} ${months} ay`;
  return `${official ? 'Official warranty' : 'Store warranty'}, ${months} month${months === 1 ? '' : 's'}`;
};
