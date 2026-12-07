// Runs before `vite build`: writes public/sitemap.xml and public/robots.txt.
// Set VITE_SITE_URL (e.g. https://www.example.com) so the sitemap uses the real store address.
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(path.resolve(__dirname, '..'), 'public');
const sitemapPath = path.join(publicDir, 'sitemap.xml');
const robotsPath = path.join(publicDir, 'robots.txt');

const siteUrl = String(process.env.VITE_SITE_URL || '').replace(/\/+$/, '');
const apiUrl = (process.env.VITE_API_URL || 'https://aramtelekom.com/api').replace(/\/+$/, '');
const sections = ['phones', 'used-phones', 'playstation', 'tablets', 'smartwatches', 'audio', 'chargers', 'power-banks', 'cases', 'accessories'];
const robotsBase = 'User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /cashier\nDisallow: /login\nDisallow: /checkout\n\n';

const staticPages = [
  { loc: `${siteUrl}/`, changefreq: 'daily', priority: '1.0' },
  { loc: `${siteUrl}/shop`, changefreq: 'daily', priority: '0.9' },
  ...sections.map((section) => ({ loc: `${siteUrl}/shop?category=${section}`, changefreq: 'daily', priority: '0.85' })),
  { loc: `${siteUrl}/about`, changefreq: 'monthly', priority: '0.6' },
  { loc: `${siteUrl}/contact`, changefreq: 'monthly', priority: '0.6' },
  { loc: `${siteUrl}/iphone-18`, changefreq: 'monthly', priority: '0.7' },
  { loc: `${siteUrl}/privacy`, changefreq: 'yearly', priority: '0.3' },
];

const escapeXml = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const fetchProducts = async () => {
  try {
    const response = await fetch(`${apiUrl}/products`, { signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error(`Unexpected status ${response.status}`);
    const payload = await response.json();
    const rows = Array.isArray(payload?.data) ? payload.data : [];
    return rows
      .filter((product) => product?.slug || product?._id)
      .map((product) => ({
        loc: `${siteUrl}/product/${encodeURIComponent(product.slug || product._id)}`,
        changefreq: 'weekly',
        priority: '0.8',
        lastmod: product.updatedAt ? new Date(product.updatedAt).toISOString().split('T')[0] : undefined,
      }));
  } catch (error) {
    console.warn(`[sitemap] Product list unavailable, writing static pages only: ${error.message}`);
    return [];
  }
};

const buildEntry = (entry) => [
  '  <url>',
  `    <loc>${escapeXml(entry.loc)}</loc>`,
  ...(entry.lastmod ? [`    <lastmod>${escapeXml(entry.lastmod)}</lastmod>`] : []),
  `    <changefreq>${entry.changefreq}</changefreq>`,
  `    <priority>${entry.priority}</priority>`,
  '  </url>',
].join('\n');

await mkdir(publicDir, { recursive: true });

if (!siteUrl) {
  // The API serves a live /sitemap.xml, so robots.txt still points crawlers at it.
  await writeFile(robotsPath, `${robotsBase}Sitemap: https://aramtelekom.com/sitemap.xml\n`, 'utf8');
  console.warn('[sitemap] VITE_SITE_URL is not set; sitemap skipped.');
} else {
  const entries = Array.from(
    new Map([...staticPages, ...(await fetchProducts())].map((entry) => [entry.loc, entry])).values()
  );
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries.map(buildEntry),
    '</urlset>',
    '',
  ].join('\n');
  await writeFile(sitemapPath, xml, 'utf8');
  await writeFile(robotsPath, `${robotsBase}Sitemap: ${siteUrl}/sitemap.xml\n`, 'utf8');
  console.log(`[sitemap] Wrote ${entries.length} URLs`);
}
