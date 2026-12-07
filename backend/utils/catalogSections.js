// Store sections that currently have products, using the same rule as the storefront
// (frontend/src/utils/catalog.js): a section matches the category slug or one of its names,
// and a used or refurbished phone counts as "used-phones".
const SECTIONS = [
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

function sectionOf(product) {
  const category = product.category || {};
  const names = Object.values(category.name || {});
  const section = SECTIONS.find(([slug, ...labels]) => slug === category.slug || names.some((n) => labels.includes(n)))?.[0];
  const condition = product.condition || product.specs?.condition;
  if (section === 'phones' && ['used', 'refurbished'].includes(condition)) return 'used-phones';
  return section;
}

const filledSections = (products) => new Set(products.map(sectionOf).filter(Boolean));

// Brand page key for a product, as phoneBrand() in the storefront: "iphone" for Apple, "samsung"…
const BRANDS = [
  ['huawei', /^(huawei|هواوي)(?:\s|$)/i],
  ['samsung', /^(samsung|galaxy|سامسونج|سامسونغ|سامسون)(?:\s|$)/i],
  ['iphone', /^(apple|iphone|آيفون|ايفون)(?:\s|$)/i],
  ['poco', /^(poco|بوكو)(?:\s|$)/i],
  ['xiaomi', /^(xiaomi|redmi|شاومي|شومي|ريدمي)(?:\s|$)/i],
];

function brandOf(product) {
  const raw = String(product.brand || product.specs?.brand || '').trim();
  const values = raw && !/^aram$/i.test(raw) ? [raw] : Object.values(product.name || {});
  const known = BRANDS.find(([, pattern]) => values.some((value) => pattern.test(value)))?.[0];
  return known || (values[0] === raw ? raw.toLowerCase() : '');
}

// Brands with at least one product in a store section (the brand pages list only those).
const filledBrands = (products) => new Set(products.filter(sectionOf).map(brandOf).filter(Boolean));

module.exports = { SECTIONS, sectionOf, filledSections, brandOf, filledBrands };
