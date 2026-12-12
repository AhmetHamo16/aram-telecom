// Store contact details. Fallbacks only: the live values come from Admin → Content.
export const STORE_WHATSAPP_NUMBER = String(import.meta.env.VITE_WHATSAPP_NUMBER || '905055600066').replace(/\D/g, '');
export const STORE_EMAIL = 'aramtelekom@gmail.com';
export const STORE_PHONE = '05055600066';

// "05055600066" -> "0505 560 00 66" (Turkish mobile format); other values are shown as typed.
export const formatPhone = (value) => {
  const digits = String(value || '').replace(/\D/g, '');
  const local = digits.startsWith('90') && digits.length === 12 ? `0${digits.slice(2)}` : digits;
  return local.length === 11 && local.startsWith('0')
    ? `${local.slice(0, 4)} ${local.slice(4, 7)} ${local.slice(7, 9)} ${local.slice(9)}`
    : String(value || '');
};
export const toTelUrl = (value) => `tel:+${normalizeWhatsAppNumber(value)}`;
export const STORE_INSTAGRAM_URL = 'https://www.instagram.com/aram.telekom';
export const STORE_TIKTOK_URL = 'https://www.tiktok.com/@aram.merkez';

export const normalizeWhatsAppNumber = (value) => {
  const digits = String(value || '').replace(/\D/g, '');

  if (digits.startsWith('90') && digits.length === 12) {
    return digits;
  }

  if (digits.startsWith('0') && digits.length === 11) {
    return `90${digits.slice(1)}`;
  }

  if (digits.startsWith('5') && digits.length === 10) {
    return `90${digits}`;
  }

  return STORE_WHATSAPP_NUMBER;
};

export const toWhatsAppUrl = (value, message = '') => {
  if (typeof value === 'string' && value.startsWith('http')) {
    try {
      const url = new URL(value);
      if (['wa.me', 'api.whatsapp.com', 'web.whatsapp.com'].includes(url.hostname)) {
        if (message) url.searchParams.set('text', message);
        return url.toString();
      }
    } catch { /* Fall back to the configured store number. */ }
    return toWhatsAppUrl(STORE_WHATSAPP_NUMBER, message);
  }

  const baseUrl = `https://wa.me/${normalizeWhatsAppNumber(value)}`;
  return message ? `${baseUrl}?text=${encodeURIComponent(message)}` : baseUrl;
};

// The shop on Google Maps ("aram merkezi", Çırpan Mah. San Sk. 23/A, Osmangazi/Bursa).
export const STORE_ADDRESS = 'Çırpan Mah. San Sk. No: 23/A, 16050 Osmangazi / Bursa';
export const STORE_MAPS_URL = 'https://maps.google.com/?cid=4019244364165833616';
export const STORE_DIRECTIONS_URL = 'https://www.google.com/maps/dir/?api=1&destination=40.193906,29.0533385';
export const storeMapEmbedUrl = (language = 'tr') =>
  `https://maps.google.com/maps?q=40.193906,29.0533385&z=17&hl=${encodeURIComponent(language)}&output=embed`;
