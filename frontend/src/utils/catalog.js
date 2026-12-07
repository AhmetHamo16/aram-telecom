export const sections = [
  ['phones', 'هواتف', 'Phones', 'Telefonlar'],
  ['used-phones', 'هواتف مستعملة', 'Used phones', 'İkinci el telefonlar'],
  ['playstation', 'بلايستيشن وألعاب', 'PlayStation & gaming', 'PlayStation ve oyun'],
  ['tablets', 'تابلت', 'Tablets', 'Tabletler'],
  ['smartwatches', 'ساعات ذكية', 'Smartwatches', 'Akıllı saatler'],
  ['power-banks', 'باور بانك', 'Power banks', 'Taşınabilir şarj'],
  ['chargers', 'شواحن وكابلات', 'Chargers and cables', 'Şarj ve kablolar'],
  ['audio', 'سماعات', 'Audio', 'Kulaklıklar'],
  ['cases', 'أغطية وحماية', 'Cases and protection', 'Kılıf ve koruma'],
  ['accessories', 'إكسسوارات', 'Accessories', 'Aksesuarlar'],
];

// Cells of /aram-category-grid.jpg (3x3) in image order; sections not listed here show an icon instead.
export const spriteCells = ['', 'phones', 'tablets', 'smartwatches', 'power-banks', 'chargers', 'audio', 'cases', 'accessories'];

// Stand-alone pictures for sections that have no cell in the sprite.
export const sectionImages = { 'used-phones': '/section-used-phones.svg', playstation: '/section-playstation.svg' };

export const phoneBrands = [
  ['Huawei', 'هواوي', /^(huawei|هواوي)(?:\s|$)/i],
  ['Samsung', 'سامسونج', /^(samsung|galaxy|سامسونج|سامسونغ|سامسون)(?:\s|$)/i],
  ['iPhone', 'آيفون', /^(apple|iphone|آيفون|ايفون)(?:\s|$)/i],
  ['POCO', 'بوكو', /^(poco|بوكو)(?:\s|$)/i],
  ['Xiaomi', 'شاومي', /^(xiaomi|redmi|شاومي|شومي|ريدمي)(?:\s|$)/i],
];

export const showcaseBrands = [
  ['Samsung', 'samsung', 'سامسونج'], ['Apple', 'iphone', 'آيفون'],
  ['Xiaomi', 'xiaomi', 'شاومي'], ['POCO', 'poco', 'بوكو'],
];

export function phoneBrand(product) {
  const raw = String(product.brand || product.specs?.brand || '').trim();
  const values = raw && !/^(phonepro|melora|aram)$/i.test(raw) ? [raw] : Object.values(product.name || {});
  return phoneBrands.find(([, , pattern]) => values.some(value => pattern.test(value)))?.[0] || (values[0] === raw ? raw : '') || '';
}

export const isUsedCondition = (product) =>
  ['used', 'refurbished'].includes(product?.condition || product?.specs?.condition);

export function catalogSection(product) {
  const section = sections.find(([slug, ...names]) => slug === product.category?.slug ||
    Object.values(product.category?.name || {}).some(name => names.includes(name)))?.[0];
  // A used or refurbished phone listed under "Phones" belongs in the used-phones section.
  if (section === 'phones' && isUsedCondition(product)) return 'used-phones';
  return section;
}

export function matchesStock(count, filter) {
  if (filter === 'out_of_stock') return count <= 0;
  if (filter === 'low_stock') return count > 0 && count < 5;
  return filter !== 'in_stock' || count > 0;
}
