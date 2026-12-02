import { createContext } from 'react';

export const StoreContent = createContext(null);
export const policies = [
  ['shippingPolicy', { ar: 'التوصيل', en: 'Delivery', tr: 'Teslimat' }],
  ['warrantyPolicy', { ar: 'الضمان', en: 'Warranty', tr: 'Garanti' }],
  ['returnsPolicy', { ar: 'الاستبدال والإرجاع', en: 'Exchanges and returns', tr: 'Değişim ve iade' }],
];
