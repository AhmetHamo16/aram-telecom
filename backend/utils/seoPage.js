// Fills the storefront's index.html with page-specific title, description, link previews and
// structured data, so search engines and link previews see real content without running JavaScript.
const SITE = 'https://aramtelekom.com';

const esc = (value) => String(value ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// JSON inside <script> must not be able to close the tag.
const jsonLd = (data) => JSON.stringify(data).replace(/</g, '\\u003c');
const pick = (value) => (value && typeof value === 'object' ? value.ar || value.en || value.tr || '' : value || '');
const clip = (text, max = 160) => {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  return clean.length > max ? `${clean.slice(0, max - 1).trim()}…` : clean;
};
const absolute = (url) => (!url ? `${SITE}/aram-18-studio.jpg` : /^https?:\/\//.test(url) ? url : `${SITE}${url.startsWith('/') ? '' : '/'}${url}`);

const STATIC_PAGES = {
  '/shop': ['المتجر | ARAM Telecom', 'تسوّق هواتف جديدة ومستعملة، أجهزة بلايستيشن، سماعات وشواحن وإكسسوارات في بورصة مع الدفع عند الاستلام.'],
  '/brands': ['الماركات | ARAM Telecom', 'سامسونغ، آيفون، شاومي، بوكو وغيرها: كل الماركات المتوفرة في آرام للاتصالات في بورصة.'],
  '/about': ['من نحن | ARAM Telecom', 'آرام للاتصالات محل هواتف في بورصة: أجهزة جديدة ومستعملة مفحوصة، بلايستيشن وإكسسوارات.'],
  '/contact': ['اتصل بنا | ARAM Telecom', 'العنوان: Çırpan Mah. San Sk. No: 23/A، أوسمانغازي، بورصة. واتساب: +90 505 560 00 66.'],
  '/iphone-18': ['آيفون 18 | ARAM Telecom', 'آيفون 18 باللون البوردو في آرام للاتصالات، بورصة. اسأل عن السعر والألوان المتوفرة على واتساب.'],
  '/privacy': ['سياسة الخصوصية | ARAM Telecom', 'كيف تتعامل آرام للاتصالات مع بياناتك الشخصية.'],
};
const CATEGORY_NAMES = { phones: 'هواتف جديدة', 'used-phones': 'هواتف مستعملة', playstation: 'بلايستيشن وألعاب', tablets: 'تابلت', accessories: 'إكسسوارات', audio: 'سماعات', chargers: 'شواحن وكابلات', cases: 'أغطية وحماية' };
const BRAND_NAMES = { samsung: 'سامسونغ', iphone: 'آيفون', apple: 'آيفون', xiaomi: 'شاومي', poco: 'بوكو', huawei: 'هواوي' };

// Replaces the default head tags and the loading block with the page's own.
function render(template, { title, description, url, image, type = 'website', heading, body = '', data }) {
  const canonical = `${SITE}${url}`;
  let html = template
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*"\s*\/>/, `<meta name="description" content="${esc(description)}" />`)
    .replace(/<meta property="og:title" content="[^"]*"\s*\/>/, `<meta property="og:title" content="${esc(title)}" />`)
    .replace(/<meta property="og:description" content="[^"]*"\s*\/>/, `<meta property="og:description" content="${esc(description)}" />`)
    .replace(/<meta property="og:type" content="[^"]*"\s*\/>/, `<meta property="og:type" content="${esc(type)}" />`)
    .replace(/<meta property="og:url" content="[^"]*"\s*\/>/, `<meta property="og:url" content="${esc(canonical)}" />`)
    .replace(/<link rel="canonical" href="[^"]*"\s*\/>/, `<link rel="canonical" href="${esc(canonical)}" />`);
  if (image) html = html.replace(/<meta property="og:image" content="[^"]*"\s*\/>/, `<meta property="og:image" content="${esc(absolute(image))}" />`);
  if (data) html = html.replace('</head>', `    <script type="application/ld+json">${jsonLd(data)}</script>\n  </head>`);
  if (heading) {
    html = html.replace(/<div id="root">[\s\S]*?<\/div><\/div>/,
      `<div id="root"><main style="max-width:720px;margin:0 auto;padding:2rem 1.25rem;font-family:system-ui,sans-serif;color:#2f6fd0;text-align:center"><strong style="letter-spacing:.2em">ARAM</strong><h1 style="font-size:1.4rem">${esc(heading)}</h1>${body}</main></div>`);
  }
  return html;
}

async function productPage(template, Product, slug) {
  const query = /^[0-9a-f]{24}$/i.test(slug) ? { $or: [{ slug }, { _id: slug }] } : { slug };
  const product = await Product.findOne({ ...query, isActive: true, storeOnly: { $ne: true } })
    .select('name description price salePrice images slug brand condition variants.stock stock').lean();
  if (!product) return null;
  const name = pick(product.name);
  const onSale = product.salePrice > 0 && product.salePrice < product.price;
  const price = onSale ? product.salePrice : product.price;
  const stock = product.variants?.length ? product.variants.reduce((sum, v) => sum + (Number(v.stock) || 0), 0) : Number(product.stock) || 0;
  const description = clip(pick(product.description) || `${name} في آرام للاتصالات، بورصة. الدفع عند الاستلام.`);
  const image = product.images?.[0]?.url || product.images?.[0];
  const url = `/product/${encodeURIComponent(product.slug || product._id)}`;
  const priceText = `${new Intl.NumberFormat('tr-TR').format(price)} ₺`;
  return render(template, {
    title: `${name} | ARAM Telecom`, description, url, image, type: 'product', heading: name,
    body: `<p style="font-size:1.25rem;font-weight:700">${esc(priceText)}</p><p style="color:#52637d">${esc(description)}</p>`,
    data: {
      '@context': 'https://schema.org', '@type': 'Product', name, description, image: absolute(image), url: `${SITE}${url}`,
      ...(product.brand && { brand: { '@type': 'Brand', name: product.brand } }),
      itemCondition: product.condition === 'used' ? 'https://schema.org/UsedCondition' : 'https://schema.org/NewCondition',
      offers: { '@type': 'Offer', price: String(price), priceCurrency: 'TRY', url: `${SITE}${url}`,
        availability: stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
        seller: { '@type': 'Organization', name: 'ARAM Telecom' } },
    },
  });
}

/**
 * Returns { status, html } for a storefront URL. Unknown products get 404 so search engines
 * drop them, while the page itself still loads the app (which shows its own "not found").
 */
async function seoPage(template, Product, path, query = {}) {
  const product = path.match(/^\/product\/([^/]+)\/?$/);
  if (product) {
    const html = await productPage(template, Product, decodeURIComponent(product[1]));
    return html ? { status: 200, html } : { status: 404, html: render(template, { title: 'المنتج غير موجود | ARAM Telecom', description: 'هذا المنتج لم يعد متوفرًا.', url: path }) };
  }
  const brand = path.match(/^\/brand\/([a-z0-9-]+)\/?$/i);
  if (brand) {
    const name = BRAND_NAMES[brand[1].toLowerCase()] || brand[1];
    return { status: 200, html: render(template, { title: `${name} | ARAM Telecom`, description: `أجهزة ${name} الجديدة والمستعملة وإكسسواراتها في آرام للاتصالات، بورصة، مع الدفع عند الاستلام.`, url: path, heading: `أجهزة ${name}` }) };
  }
  if (path === '/shop' && CATEGORY_NAMES[query.category]) {
    const name = CATEGORY_NAMES[query.category];
    return { status: 200, html: render(template, { title: `${name} | ARAM Telecom`, description: `${name} في آرام للاتصالات، بورصة. الدفع عند الاستلام وتواصل مباشر على واتساب.`, url: `/shop?category=${encodeURIComponent(query.category)}`, heading: name }) };
  }
  const page = STATIC_PAGES[path.replace(/\/+$/, '')];
  if (page) return { status: 200, html: render(template, { title: page[0], description: page[1], url: path.replace(/\/+$/, ''), heading: page[0].split(' | ')[0] }) };
  return { status: 200, html: template };
}

module.exports = { seoPage, render };
