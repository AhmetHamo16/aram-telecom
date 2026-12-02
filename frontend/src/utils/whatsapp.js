// Fallback only: the live number comes from Admin → Content → WhatsApp.
export const STORE_WHATSAPP_NUMBER = String(import.meta.env.VITE_WHATSAPP_NUMBER || '905057777723').replace(/\D/g, '');
export const STORE_INSTAGRAM_URL = 'https://www.instagram.com/aram_telecom';
export const STORE_TIKTOK_URL = 'https://www.tiktok.com/@aram_telecom';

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
