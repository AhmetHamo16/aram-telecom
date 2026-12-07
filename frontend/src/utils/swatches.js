// Common color names (English, Arabic, Turkish) -> swatch color. Unknown names are not drawn.
export const SWATCHES = {
  black: '#111827', 'أسود': '#111827', siyah: '#111827', 'midnight': '#1f2937', 'graphite': '#3f3f46',
  white: '#f9fafb', 'أبيض': '#f9fafb', beyaz: '#f9fafb', 'starlight': '#f3efe6',
  blue: '#2563eb', 'أزرق': '#2563eb', mavi: '#2563eb', navy: '#1e3a8a',
  red: '#dc2626', 'أحمر': '#dc2626', kirmizi: '#dc2626', 'kırmızı': '#dc2626',
  green: '#16a34a', 'أخضر': '#16a34a', yesil: '#16a34a', 'yeşil': '#16a34a',
  gold: '#d4a64a', 'ذهبي': '#d4a64a', altin: '#d4a64a', 'altın': '#d4a64a',
  silver: '#c0c4cc', 'فضي': '#c0c4cc', gumus: '#c0c4cc', 'gümüş': '#c0c4cc',
  gray: '#9ca3af', grey: '#9ca3af', 'رمادي': '#9ca3af', gri: '#9ca3af', titanium: '#a8a29e', 'تيتانيوم': '#a8a29e',
  purple: '#7c3aed', 'بنفسجي': '#7c3aed', mor: '#7c3aed', lavender: '#c4b5fd',
  pink: '#ec4899', 'وردي': '#ec4899', pembe: '#ec4899',
  orange: '#f97316', 'برتقالي': '#f97316', turuncu: '#f97316',
  yellow: '#facc15', 'أصفر': '#facc15', sari: '#facc15', 'sarı': '#facc15',
  teal: '#0f766e', 'تركوازي': '#0f766e', mint: '#99f6e4', cream: '#f5f0e1', natural: '#b9b1a6', desert: '#c8a97e',
  burgundy: '#6d1a2a', bordo: '#6d1a2a', 'بوردو': '#6d1a2a', 'نبيتي': '#6d1a2a', violet: '#8b5cf6', coral: '#fb7185', lime: '#a3e635',
  brown: '#92400e', 'بني': '#92400e', kahverengi: '#92400e',
};
export const swatchOf = (name) => {
  const key = String(name || '').trim().toLowerCase();
  return SWATCHES[key] || SWATCHES[key.split(/\s+/).pop()] || null;
};
