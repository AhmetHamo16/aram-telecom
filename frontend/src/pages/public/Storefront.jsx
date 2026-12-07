import React, { useEffect, useState, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  LayoutGrid, Smartphone, Tablet, Watch, BatteryCharging,
  Cable, Headphones, Shield, Plug, Gamepad2, RefreshCcw,
  PackageSearch, Search, ChevronRight, Zap, ArrowDown, SlidersHorizontal, X, Banknote, MessageCircle, ArrowLeft,
} from 'lucide-react';
import ProductCard from '../../components/product/ProductCard';
import ProductComparison from '../../components/product/ProductComparison';
import useLangStore from '../../store/useLangStore';
import useCurrencyStore from '../../store/useCurrencyStore';
import { productService } from '../../services/productService';
import { settingsService } from '../../services/settingsService';
import { resolveProductImage } from '../../utils/assets';
import { sections, spriteCells, sectionImages, catalogSection, phoneBrands, phoneBrand, showcaseBrands } from '../../utils/catalog';

const PAGE_LOADED_AT = Date.now();

/* ─── useScrollReveal hook ──────────────────────────────────── */
function useScrollReveal() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(() => typeof window === 'undefined' || !window.IntersectionObserver ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const el = ref.current;
    if (!el || visible) return;
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setVisible(true); obs.disconnect(); }
    }, { threshold: 0.08 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [visible]);
  return [ref, visible];
}

/* ─── Countdown Timer ───────────────────────────────────────── */
const DEAL_TEXT = {
  ar: { tag: 'عرض اليوم', ends: 'ينتهي العرض خلال', buy: 'اشترِ الآن', save: 'وفّر', units: ['ساعة', 'دقيقة', 'ثانية'] },
  en: { tag: 'Today’s deal', ends: 'Deal ends in', buy: 'Buy now', save: 'Save', units: ['hrs', 'min', 'sec'] },
  tr: { tag: 'Günün fırsatı', ends: 'Fırsatın bitmesine', buy: 'Hemen al', save: 'Kazancınız', units: ['saat', 'dk', 'sn'] },
};

// Admin picks the product (and an optional end time) from Products; otherwise a discounted product rotates daily.
function DailyDeals({ products, deal, language }) {
  const [now, setNow] = useState(Date.now);
  const formatPrice = useCurrencyStore(s => s.formatPrice);
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  if (deal?.enabled === false) return null;
  const t = DEAL_TEXT[language] || DEAL_TEXT.tr;
  const dayClock = now + 10800000; // Istanbul time
  const ends = deal?.endsAt ? Date.parse(deal.endsAt) : NaN;
  const chosen = deal?.product && !(ends <= now) ? products.find(p => p._id === deal.product) : null;
  const discounted = products.filter(p => catalogSection(p) && p.salePrice > 0 && p.salePrice < p.price);
  const item = chosen || discounted[Math.floor(dayClock / 86400000) % (discounted.length || 1)];
  if (!item) return null;
  const left = Math.max(0, chosen && Number.isFinite(ends) ? ends - now : 86400000 - dayClock % 86400000);
  const clock = [Math.floor(left / 3600000), Math.floor(left / 60000) % 60, Math.floor(left / 1000) % 60].map(n => String(n).padStart(2, '0'));
  const hasSale = item.salePrice > 0 && item.salePrice < item.price;
  const pct = hasSale ? Math.round(100 - (item.salePrice / item.price) * 100) : 0;
  const href = '/product/' + (item.slug || item._id);
  const name = item.name?.[language] || item.name?.en;
  return (
    <aside className="aram-daily" aria-label={t.tag}>
      <Link to={href} className="aram-daily__item">
        <span className="aram-daily__photo">
          <img src={resolveProductImage(item)} alt="" width="96" height="96" loading="lazy" />
          {pct ? <b className="aram-daily__pct" dir="ltr">{language === 'en' ? '-' + pct + '%' : '-%' + pct}</b> : null}
        </span>
        <span className="aram-daily__info">
          <span className="aram-daily__tag">{t.tag}</span>
          <strong>{name}</strong>
          <span className="aram-daily__prices">
            <b>{formatPrice(hasSale ? item.salePrice : item.price)}</b>
            {hasSale ? <del>{formatPrice(item.price)}</del> : null}
            {hasSale ? <em>{t.save} {formatPrice(item.price - item.salePrice)}</em> : null}
          </span>
        </span>
      </Link>
      <div className="aram-daily__side">
        <div className="aram-daily__timer">
          <small>{t.ends}</small>
          <span dir="ltr">{clock.map((v, i) => <span key={i}><b>{v}</b><i>{t.units[i]}</i></span>)}</span>
        </div>
        <Link to={href} className="aram-daily__buy">{t.buy}</Link>
      </div>
    </aside>
  );
}

/* ─── Price Range Slider ────────────────────────────────────── */
function PriceSlider({ products, onFilter, language }) {
  const prices = (products || []).map(p => p.salePrice || p.price || 0).filter(Boolean);
  const minP = prices.length ? Math.floor(Math.min(...prices)) : 0;
  const maxP = prices.length ? Math.ceil(Math.max(...prices)) : 10000;
  const [low, setLow] = useState(minP);
  const [high, setHigh] = useState(maxP);
  // Reset the handles when the product price range changes (adjust state during render).
  const [bounds, setBounds] = useState([minP, maxP]);
  if (bounds[0] !== minP || bounds[1] !== maxP) { setBounds([minP, maxP]); setLow(minP); setHigh(maxP); }
  useEffect(() => { onFilter(low, high); }, [low, high]);

  const label = { ar: 'نطاق السعر', en: 'Price range', tr: 'Fiyat aralığı' }[language] || 'Price range';
  return (
    <div style={{ background: 'var(--bg-card)', borderRadius: 12, padding: '14px 16px', border: '1px solid var(--border-color)', boxShadow: '0 1px 6px rgba(0,0,0,.05)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '.8px' }}>
          <SlidersHorizontal size={13} /> {label}
        </div>
        <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent)' }}>{low} – {high}</span>
      </div>
      <div style={{ position: 'relative', height: 4, background: 'var(--bg-secondary)', borderRadius: 4, margin: '8px 0 16px' }}>
        <div style={{
          position: 'absolute', height: '100%', borderRadius: 4, background: 'linear-gradient(90deg,#e56b00,#f5920a)',
          left: `${((low - minP) / (maxP - minP || 1)) * 100}%`,
          right: `${100 - ((high - minP) / (maxP - minP || 1)) * 100}%`,
        }} />
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        <input type="range" aria-label={{ar:'أقل سعر',en:'Minimum price',tr:'En düşük fiyat'}[language]} disabled={!prices.length || minP === maxP} min={minP} max={maxP} value={low}
          onChange={e => setLow(Math.min(Number(e.target.value), high))}
          style={{ flex: 1, accentColor: 'var(--accent)', cursor: 'pointer' }}
        />
        <input type="range" aria-label={{ar:'أعلى سعر',en:'Maximum price',tr:'En yüksek fiyat'}[language]} disabled={!prices.length || minP === maxP} min={minP} max={maxP} value={high}
          onChange={e => setHigh(Math.max(Number(e.target.value), low))}
          style={{ flex: 1, accentColor: 'var(--accent)', cursor: 'pointer' }}
        />
      </div>
    </div>
  );
}

const icons = {
  '': LayoutGrid, phones: Smartphone, 'used-phones': RefreshCcw, playstation: Gamepad2, tablets: Tablet,
  smartwatches: Watch, 'power-banks': BatteryCharging,
  chargers: Cable, audio: Headphones, cases: Shield, accessories: Plug,
};

/* ─── Promo Ticker ─────────────────────────────────────────── */
function PromoTicker({ language }) {
  const items = {
    ar: ['📱 أحدث الهواتف الأصلية', '♻️ هواتف مستعملة مفحوصة مع ضمان', '🎮 أجهزة بلايستيشن وألعاب', '🎧 سماعات وشواحن وإكسسوارات', '📦 توصيل سريع والدفع عند الاستلام'],
    en: ['📱 Latest original phones', '♻️ Inspected used phones with warranty', '🎮 PlayStation consoles & games', '🎧 Audio, chargers & accessories', '📦 Fast delivery, cash on delivery'],
    tr: ['📱 En yeni orijinal telefonlar', '♻️ Garantili, kontrol edilmiş ikinci el telefonlar', '🎮 PlayStation konsol ve oyunlar', '🎧 Kulaklık, şarj ve aksesuarlar', '📦 Hızlı teslimat, kapıda ödeme'],
  }[language] || [];
  const doubled = [...items, ...items];
  return (
    <div style={{ background: 'linear-gradient(90deg,#c75c00,#e87800,#c75c00)', overflow: 'hidden', whiteSpace: 'nowrap', borderBottom: '1px solid rgba(255,255,255,.1)' }} className="py-2 text-white text-sm font-bold select-none">
      <div style={{ display: 'inline-block', animation: 'promoScroll 32s linear infinite', willChange: 'transform' }}>
        {doubled.map((item, i) => (
          <span key={i} className="inline-block px-8">{item} <span style={{ opacity: 0.35, margin: '0 8px' }}>✦</span></span>
        ))}
      </div>
      <style>{`@keyframes promoScroll{0%{transform:translateX(0)}100%{transform:translateX(-50%)}}`}</style>
    </div>
  );
}

/* ─── Reveal Card wrapper ───────────────────────────────────── */
function RevealCard({ children, delay = 0 }) {
  const [ref, visible] = useScrollReveal();
  return (
    <div
      ref={ref}
      className="aram-reveal"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'none' : 'translateY(22px)',
        transition: `opacity .5s ${delay}ms cubic-bezier(.22,1,.36,1), transform .5s ${delay}ms cubic-bezier(.22,1,.36,1)`,
      }}
    >
      {children}
    </div>
  );
}

/* ─── Skeleton Loader ───────────────────────────────────────── */
function SkeletonCard() {
  return (
    <div style={{ background: '#fff', borderRadius: 14, border: '1px solid #eee', overflow: 'hidden', animation: 'skeletonPulse 1.6s ease-in-out infinite' }}>
      <div style={{ background: '#f0f0f0', aspectRatio: '1' }} />
      <div style={{ padding: '12px 14px 16px', display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ height: 12, background: '#f0f0f0', borderRadius: 6, width: '85%' }} />
        <div style={{ height: 12, background: '#f0f0f0', borderRadius: 6, width: '60%' }} />
        <div style={{ height: 16, background: '#f5e8d8', borderRadius: 6, width: '45%', marginTop: 4 }} />
      </div>
      <style>{`@keyframes skeletonPulse{0%,100%{opacity:1}50%{opacity:.5}}`}</style>
    </div>
  );
}

/* ─── Product Grid Card ─────────────────────────────────────── */
function ShopCard({ product }) {
  const { language } = useLangStore();
  const formatPrice = useCurrencyStore(s => s.formatPrice);
  const [hovered, setHovered] = useState(false);
  const name = language === 'ar' ? product.name?.ar : language === 'tr' ? product.name?.tr : product.name?.en;
  const safeName = name || product.name?.en || 'Product';
  const img = product.images?.[0]?.url || product.image || '/placeholder.svg';
  const hasDiscount = product.salePrice > 0 && product.salePrice < product.price;
  const pct = hasDiscount ? Math.round(100 - (product.salePrice / product.price) * 100) : 0;
  const isNew = product.createdAt && (PAGE_LOADED_AT - Date.parse(product.createdAt)) < 14 * 24 * 60 * 60 * 1000;

  return (
    <Link
      to={`/product/${product.slug || product._id}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'flex', flexDirection: 'column', textDecoration: 'none',
        background: '#fff', borderRadius: 14,
        border: `1.5px solid ${hovered ? '#e56b00' : '#ebebeb'}`,
        boxShadow: hovered ? '0 12px 36px rgba(229,107,0,.14)' : '0 2px 10px rgba(0,0,0,.06)',
        overflow: 'hidden', position: 'relative',
        transition: 'transform .22s cubic-bezier(.34,1.56,.64,1), box-shadow .22s, border-color .22s',
        transform: hovered ? 'translateY(-5px) scale(1.01)' : 'none',
      }}
    >
      {/* badges row */}
      <div style={{ position: 'absolute', top: 10, left: 10, zIndex: 20, display: 'flex', flexDirection: 'column', gap: 4 }}>
        {hasDiscount && (
          <div style={{
            background: 'linear-gradient(135deg,#e56b00,#f5920a)',
            color: '#fff', borderRadius: 6,
            padding: '3px 9px', fontSize: 11, fontWeight: 800,
            boxShadow: '0 2px 8px rgba(229,107,0,.4)',
            letterSpacing: '.5px',
          }}>−{pct}%</div>
        )}
        {isNew && !hasDiscount && (
          <div style={{
            background: 'linear-gradient(135deg,#0ea5e9,#2563eb)',
            color: '#fff', borderRadius: 6,
            padding: '3px 9px', fontSize: 11, fontWeight: 800,
            boxShadow: '0 2px 8px rgba(14,165,233,.4)',
            letterSpacing: '.5px',
          }}>NEW</div>
        )}
      </div>

      {/* image */}
      <div style={{ background: 'linear-gradient(145deg,#fafafa,#f3f3f3)', aspectRatio: '1', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 8 }}>
        <img
          src={img} alt={safeName} loading="lazy"
          style={{ width: '90%', height: '90%', objectFit: 'contain', transition: 'transform .4s cubic-bezier(.34,1.56,.64,1)', transform: hovered ? 'scale(1.08)' : 'scale(1)' }}
          onError={e => { e.currentTarget.src = '/placeholder.svg'; }}
        />
      </div>

      {/* info */}
      <div style={{ padding: '10px 13px 14px', flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <p style={{ fontSize: 12.5, fontWeight: 600, color: '#1a1a2e', lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', flex: 1 }}>
          {safeName}
        </p>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
          <span style={{ fontSize: 15, fontWeight: 800, color: hasDiscount ? '#e56b00' : '#1a1a2e', letterSpacing: '-.3px' }}>
            {formatPrice(hasDiscount ? product.salePrice : product.price)}
          </span>
          {hasDiscount && (
            <span style={{ fontSize: 11.5, color: '#bbb', textDecoration: 'line-through', fontWeight: 500 }}>
              {formatPrice(product.price)}
            </span>
          )}
        </div>
        {/* subtle bottom bar */}
        <div style={{
          marginTop: 4, height: 3, borderRadius: 3,
          background: hovered ? 'linear-gradient(90deg,#e56b00,#f5920a)' : '#f0f0f0',
          transition: 'background .3s',
        }} />
      </div>
    </Link>
  );
}

/* ─── Main Component ────────────────────────────────────────── */
export default function Storefront({ storefront = false }) {
  const { language } = useLangStore();
  const column = { ar: 1, en: 2, tr: 3 }[language] || 1;
  const [params, setParams] = useSearchParams();
  const [rows, setRows] = useState(null);
  const [failed, setFailed] = useState(false);
  const [sort, setSort] = useState('');
  const [priceRange, setPriceRange] = useState([0, Infinity]);
  const [compared, setCompared] = useState([]);

  const copy = {
    ar: ['ARAM', 'الهواتف الذكية وتوابعها', 'تصفّح المتجر', 'دليل المنتجات', 'ابحث عن جهاز أو ملحق', 'ترتيب المنتجات', 'ترتيب المتجر', 'السعر: من الأقل', 'السعر: من الأعلى', 'إعادة المحاولة'],
    en: ['ARAM', 'Smartphones and accessories', 'Browse the store', 'Product catalog', 'Search devices or accessories', 'Sort products', 'Store order', 'Price: low to high', 'Price: high to low', 'Try again'],
    tr: ['ARAM', 'Akıllı telefonlar ve aksesuarlar', 'Mağazayı keşfet', 'Ürün kataloğu', 'Cihaz veya aksesuar ara', 'Ürünleri sırala', 'Mağaza sırası', 'Fiyat: artan', 'Fiyat: azalan', 'Tekrar dene'],
  }[language] || [];

  const [deal, setDeal] = useState(null);
  useEffect(() => {
    if (!storefront) return;
    settingsService.getSettings().then(res => setDeal(res?.data?.dailyDeal || {})).catch(() => setDeal({}));
  }, [storefront]);

  useEffect(() => {
    let active = true;
    productService.getProducts({ limit: 1000 }).then(result => {
      if (active) setRows(Array.isArray(result.data) ? result.data : result.data?.data || []);
    }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, []);

  const section = params.get('category') || '';
  const query = (params.get('search') || '').trim().toLowerCase();
  const categoryProducts = rows?.filter(product => {
    const group = catalogSection(product);
    return group && (!section || section === group);
  });
  const selectedBrand = section === 'phones' ? params.get('brand') || '' : '';
  const brands = new Map(phoneBrands.map(([name, ar]) => [name.toLowerCase(), language === 'ar' ? ar : name]));
  for (const product of rows || []) {
    if (catalogSection(product) !== 'phones') continue;
    const name = phoneBrand(product);
    if (name && !brands.has(name.toLowerCase())) brands.set(name.toLowerCase(), name);
  }
  const products = categoryProducts?.filter(product => {
    const price = product.salePrice || product.price || 0;
    const inPriceRange = price >= priceRange[0] && price <= priceRange[1];
    return (
      (!selectedBrand || phoneBrand(product).toLowerCase() === selectedBrand) &&
      (!params.has('offers') || (product.salePrice > 0 && product.salePrice < product.price)) &&
      inPriceRange &&
      [...Object.values(product.name || {}), product.sku, product.specs?.brand, ...(catalogSection(product) === 'phones' ? [phoneBrand(product), brands.get(phoneBrand(product).toLowerCase())] : [])].some(value => String(value || '').toLowerCase().includes(query))
    );
  });
  if (sort) products?.sort((a, b) => ((a.salePrice || a.price) - (b.salePrice || b.price)) * (sort === 'asc' ? 1 : -1));
  const arrivals = storefront ? (rows || []).filter(item => catalogSection(item) && Number.isFinite(Date.parse(item.createdAt)))
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)).slice(0, 5) : [];

  /* ── STOREFRONT (home) mode ── */
  if (storefront) {
    return (
      <section className="aram-catalog text-[var(--text-primary)]">
        <div className="aram-crystal-film">
          <div className="aram-hero-stage">
            <img className="aram-hero-phone" src="/aram-iphone18-bordo.png" alt={['', 'آيفون 18 باللون البوردو', 'iPhone 18 in Burgundy', 'iPhone 18 Bordo'][column]} width="525" height="587" fetchPriority="high" />
            <div className="aram-hero-screen" aria-hidden="true"><span className="aram-hero-screen__glow" /><strong>ARAM</strong><small>TELECOM</small></div>
          </div>
          <div className="aram-hero-copy">
            <p>ARAM TELECOM</p>
            <h1>{['', 'هواتف جديدة ومستعملة، بلايستيشن وإكسسوارات', 'New and used phones, PlayStation and accessories', 'Yeni ve ikinci el telefonlar, PlayStation ve aksesuarlar'][column]}</h1>
            <span>{['', 'اطلب أونلاين وادفع عند الاستلام، أو تواصل معنا مباشرة عبر واتساب.', 'Order online and pay on delivery, or talk to us directly on WhatsApp.', 'Online sipariş verin, kapıda ödeyin ya da WhatsApp üzerinden bize yazın.'][column]}</span>
            <div>
              <Link to="/shop" className="aram-hero-primary">{['', 'تسوّق الآن', 'Shop now', 'Alışverişe başla'][column]}</Link>
              <Link to="/shop?category=used-phones" className="aram-hero-secondary">{['', 'هواتف مستعملة', 'Used phones', 'İkinci el telefonlar'][column]}</Link>
            </div>
          </div>
        </div>
        <ul className="aram-trust-strip">
          {[
            [Banknote, ['', 'الدفع عند الاستلام', 'Pay on delivery', 'Kapıda ödeme'], ['', 'لا حاجة لبطاقة بنكية', 'No card needed', 'Kart gerekmez']],
            [MessageCircle, ['', 'دعم مباشر عبر واتساب', 'Direct WhatsApp support', 'WhatsApp ile destek'], ['', 'اسأل قبل أن تشتري', 'Ask before you buy', 'Satın almadan önce sorun']],
            [Smartphone, ['', 'أجهزة جديدة ومستعملة', 'New and used devices', 'Yeni ve ikinci el cihazlar'], ['', 'حالة الجهاز واضحة في كل منتج', 'Condition shown on every item', 'Her üründe cihaz durumu']],
            [Gamepad2, ['', 'بلايستيشن وألعاب', 'PlayStation and gaming', 'PlayStation ve oyun'], ['', 'أجهزة وأذرع وإكسسوارات', 'Consoles, controllers, accessories', 'Konsol, kol ve aksesuar']],
          ].map(([icon, title, text]) => (
            <li key={title[2]}>{React.createElement(icon, { size: 22, "aria-hidden": "true" })}<div><strong>{title[column]}</strong><span>{text[column]}</span></div></li>
          ))}
        </ul>
        {rows && deal && <DailyDeals products={rows} deal={deal} language={language} />}
        <header className="aram-brand-stage">
          <p>{copy[0]}</p>
          <h2 className="aram-stage-title">{['', 'اكتشف الماركات', 'Explore the brands', 'Markaları keşfet'][column]}</h2>
          <div className="aram-brand-mosaic">
            <Link to="/shop?category=phones" className="aram-brand-feature">
              <img className="aram-collection-photo" src="/aram-18-studio.jpg" width="2172" height="724" alt="" />
              <span className="aram-brand-kicker">ARAM TELECOM</span>
              <strong>{['', 'مجموعة الهواتف', 'Phone collection', 'Telefon koleksiyonu'][column]}</strong>
              <span className="aram-brand-action">{copy[2]} <ArrowDown size={16} /></span>
            </Link>
            <Link to="/shop?category=accessories" className="aram-brand-feature is-accessories">
              <span className="aram-acc-shots" aria-hidden="true">
                <i className="acc-audio" /><i className="acc-charger" /><i className="acc-power" /><i className="acc-case" />
              </span>
              <span className="aram-brand-kicker">ARAM TELECOM</span>
              <strong>{['', 'الإكسسوارات', 'Accessories', 'Aksesuarlar'][column]}</strong>
              <span className="aram-brand-action">{['', 'سماعات، شواحن، أغطية', 'Audio, chargers, cases', 'Kulaklık, şarj, kılıf'][column]} <ArrowDown size={16} /></span>
            </Link>
            {showcaseBrands.map(([name, brand, ar]) => (
              <Link key={brand} className={'aram-brand-tile tile-' + brand} to={'/brand/' + brand}>
                <img className="aram-brand-photo" src={'/aram-brand-' + brand + '.jpg'} alt="" width="768" height="512" loading="lazy" />
                <strong className="aram-tile-mark" aria-hidden="true" dir="ltr">{name}</strong>
                <span className="aram-tile-label">{language === 'ar' ? ar : name}<ArrowDown size={16} /></span>
              </Link>
            ))}
          </div>
        </header>
        <div className="aram-home-shelves">
          {arrivals.length > 0 && (
            <section className="aram-home-shelf">
              <header><div><span className="aram-shelf-kicker">ARAM TELECOM</span><h2>{['', 'وصل حديثاً', 'New arrivals', 'Yeni gelenler'][column]}</h2></div><Link to="/shop">{['', 'عرض الكل', 'View all', 'Tümünü gör'][column]} <ArrowLeft size={16} className="aram-dir-icon" /></Link></header>
              <div className="aram-shelf-grid aram-arrivals">{arrivals.map((item,i) => <RevealCard key={item._id} delay={i * 35}><ProductCard product={item} /></RevealCard>)}</div>
            </section>
          )}
          {[...sections].sort(([a], [b]) => Number(b === 'cases') - Number(a === 'cases')).map(([key, ...names]) => {
            const items = rows?.filter(item => catalogSection(item) === key).slice(0, 8);
            if (!items?.length) return null;
            return (
              <section key={key} className="aram-home-shelf">
                <header><div><span className="aram-shelf-kicker">ARAM TELECOM</span><h2>{names[column - 1]}</h2></div><Link to={'/shop?category=' + key}>{['', 'عرض الكل', 'View all', 'Tümünü gör'][column]} <ArrowLeft size={16} className="aram-dir-icon" /></Link></header>
                <div className="aram-shelf-grid">{items.map((item,i) => <RevealCard key={item._id} delay={Math.min(i * 35,200)}><ProductCard product={item} /></RevealCard>)}</div>
              </section>
            );
          })}
        </div>
      </section>
    );
  }

  /* ── SHOP / CATEGORY page ── */
  const pageTitle = brands.get(selectedBrand) || sections.find(row => row[0] === section)?.[column] || copy[3];
  const dealsCount = products?.filter(p => p.salePrice > 0 && p.salePrice < p.price).length || 0;

  return (
    <section className="aram-catalog text-[var(--text-primary)]" style={{ background: 'var(--bg-secondary)', minHeight: '80vh' }}>

      {/* ── Sticky Filter Header ── */}
      <div style={{
        position: 'sticky', top: 0, zIndex: 50,
        background: 'var(--navbar-bg)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid var(--border-color)',
        boxShadow: '0 2px 16px rgba(0,0,0,.06)',
      }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 16px' }}>
          {/* Category Pills row */}
          <div style={{ display: 'flex', overflowX: 'auto', gap: 6, padding: '10px 0', scrollbarWidth: 'none' }}>
            {[['', 'الكل', 'All', 'Tümü'], ...sections].map((row) => {
              const spriteIndex = spriteCells.indexOf(row[0]);
              const Icon = icons[row[0]] || LayoutGrid;
              return (
                <button key={row[0]} className="aram-photo-choice" aria-pressed={section === row[0]}
                  onClick={() => {
                    const next = new URLSearchParams(params);
                    if (row[0]) next.set('category', row[0]); else next.delete('category');
                    next.delete('brand'); setParams(next);
                  }}
                >
                  {spriteIndex >= 0
                    ? <span aria-hidden="true" style={{backgroundPosition: ((spriteIndex % 3) * 50) + "% " + (Math.floor(spriteIndex / 3) * 50) + "%"}} />
                    : sectionImages[row[0]]
                      ? <span aria-hidden="true" style={{ backgroundImage: `url(${sectionImages[row[0]]})`, backgroundSize: 'cover', backgroundPosition: 'center' }} />
                      : <span aria-hidden="true" className="aram-photo-icon"><Icon size={28} strokeWidth={1.8} /></span>}
                  {row[column]}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div id="aram-inventory" style={{ maxWidth: 1200, margin: '0 auto', padding: '20px 16px 48px' }}>

        {/* ── Page hero bar ── */}
        <div style={{
          background: 'linear-gradient(135deg,#1a1a2e 0%,#2d2d4e 100%)',
          borderRadius: 16, padding: '20px 24px', marginBottom: 20,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16,
          boxShadow: '0 4px 20px rgba(26,26,46,.2)',
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'rgba(255,255,255,.5)', marginBottom: 4 }}>
              <Link to="/" style={{ color: 'rgba(255,255,255,.5)', textDecoration: 'none' }}>{['', 'الرئيسية', 'Home', 'Ana sayfa'][column]}</Link>
              <ChevronRight size={12} />
              <span style={{ color: 'rgba(255,255,255,.8)' }}>{pageTitle}</span>
            </div>
            <h1 style={{ fontSize: 24, fontWeight: 800, color: '#fff', margin: 0, letterSpacing: '-.3px' }}>{pageTitle}</h1>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
            {/* Stats */}
            <div style={{ display: 'flex', gap: 16 }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 22, fontWeight: 800, color: '#f5920a' }}>{products?.length ?? '—'}</div>
                <div style={{ fontSize: 11, color: 'rgba(255,255,255,.5)', fontWeight: 600 }}>{['', 'منتج', 'Products', 'Ürün'][column]}</div>
              </div>
              {dealsCount > 0 && (
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 22, fontWeight: 800, color: '#34d399' }}>{dealsCount}</div>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,.5)', fontWeight: 600 }}>{['', 'عرض', 'Deals', 'İndirim'][column]}</div>
                </div>
              )}
            </div>
            {/* Countdown */}
            {daily.length > 0 && <Link to="/shop?offers=1">{['','عروض اليوم','Today’s deals','Günün fırsatları'][column]}</Link>}
          </div>
        </div>

        {/* ── Price Range Slider ── */}
        <div style={{ marginBottom: 16 }}>
          <PriceSlider
            products={categoryProducts}
            language={language}
            onFilter={(low, high) => setPriceRange([low, high])}
          />
        </div>

        {/* ── Brands Carousel ── */}
        {section === 'phones' || !section ? (
          <div style={{ background: 'var(--bg-card)', borderRadius: 14, padding: '14px 16px', marginBottom: 16, boxShadow: '0 1px 8px rgba(0,0,0,.06)', border: '1px solid var(--border-color)' }}>
            <p style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '.8px', marginBottom: 12 }}>
              {['', 'الماركات', 'Brands', 'Markalar'][column]}
            </p>
            <div style={{ display: 'flex', overflowX: 'auto', gap: 10, paddingBottom: 4, scrollbarWidth: 'none' }}>
              {Array.from(brands, ([key, name]) => {
                const isActive = selectedBrand === key;
                const hasImg = showcaseBrands.some(([, slug]) => key === slug);
                return (
                  <button key={key}
                    style={{
                      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5,
                      flexShrink: 0, background: isActive ? 'var(--bg-secondary)' : 'var(--bg-card)',
                      border: `1.5px solid ${isActive ? 'var(--accent)' : 'var(--border-color)'}`,
                      borderRadius: 12, padding: '8px 12px', cursor: 'pointer',
                      transition: 'all .2s', minWidth: 70,
                      boxShadow: isActive ? '0 4px 12px rgba(229,107,0,.2)' : 'none',
                    }}
                    onClick={() => {
                      const next = new URLSearchParams(params);
                      next.set('category', 'phones');
                      if (selectedBrand === key) next.delete('brand'); else next.set('brand', key);
                      setParams(next);
                    }}
                  >
                    <span style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      width: 44, height: 44, borderRadius: 10, overflow: 'hidden',
                      background: 'var(--bg-card)', border: `1.5px solid ${isActive ? 'var(--accent)' : '#eee'}`,
                    }}>
                      {hasImg
                        ? <img src={'/aram-brand-' + key + '.jpg'} alt={name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        : <Smartphone size={20} color={isActive ? 'var(--accent)' : 'var(--text-secondary)'} />}
                    </span>
                    <span style={{ fontSize: 11, fontWeight: 700, color: isActive ? 'var(--accent)' : 'var(--text-primary)', textAlign: 'center', lineHeight: 1.2 }}>{name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* ── Toolbar ── */}
        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 20, background: 'var(--bg-card)', borderRadius: 12, padding: '10px 14px', boxShadow: '0 1px 8px rgba(0,0,0,.06)', border: '1px solid var(--border-color)' }}>
          {/* search */}
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, flex: '1 1 180px', border: '1.5px solid var(--border-color)', borderRadius: 10, padding: '7px 12px', background: 'var(--bg-card)', minHeight: 42, transition: 'border-color .2s' }}>
            <Search size={16} color="#aab" />
            <input
              type="search"
              placeholder={copy[4]}
              value={params.get('search') || ''}
              onChange={e => {
                const next = new URLSearchParams(params);
                if (e.target.value) next.set('search', e.target.value); else next.delete('search');
                setParams(next, { replace: true });
              }}
              style={{ background: 'transparent', border: 'none', outline: 'none', fontSize: 13, color: 'var(--text-primary)', width: '100%' }}
            />
          </label>
          {/* sort */}
          <select value={sort} onChange={e => setSort(e.target.value)}
            style={{ border: '1.5px solid var(--border-color)', borderRadius: 10, padding: '7px 14px', background: 'var(--bg-card)', fontSize: 13, color: 'var(--text-primary)', minHeight: 42, cursor: 'pointer', outline: 'none', fontWeight: 600 }}>
            <option value="">{copy[6]}</option>
            <option value="asc">{copy[7]}</option>
            <option value="desc">{copy[8]}</option>
          </select>
          {/* offers toggle */}
          <button
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 7,
              border: '1.5px solid', borderRadius: 10, padding: '7px 16px', minHeight: 42,
              fontWeight: 700, fontSize: 13, cursor: 'pointer',
              borderColor: params.has('offers') ? 'var(--accent)' : '#e4e9f2',
              background: params.has('offers') ? 'linear-gradient(135deg,#e56b00,#f5920a)' : 'var(--bg-card)',
              color: params.has('offers') ? '#fff' : 'var(--text-primary)',
              boxShadow: params.has('offers') ? '0 4px 12px rgba(229,107,0,.3)' : 'none',
              transition: 'all .2s',
            }}
            onClick={() => {
              const next = new URLSearchParams(params);
              if (next.has('offers')) next.delete('offers'); else next.set('offers', '1');
              setParams(next);
            }}
          >
            <Zap size={15} fill={params.has('offers') ? '#fff' : 'none'} /> {['', 'العروض فقط', 'Deals only', 'Sadece indirimler'][column]}
          </button>
          {/* result count */}
          {rows && (
            <span style={{ marginInlineStart: 'auto', fontSize: 12, color: 'var(--text-secondary)', fontWeight: 700, background: 'var(--bg-secondary)', padding: '4px 10px', borderRadius: 20 }}>
              {products?.length ?? 0} {['', 'منتج', 'items', 'ürün'][column]}
            </span>
          )}
        </div>

        {/* ── Product Grid with Scroll Reveal ── */}
        {compared.length > 0 && <ProductComparison items={compared} language={language} clear={() => setCompared([])} />}
        {!rows ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(170px,1fr))', gap: 14 }}>
            {Array.from({ length: 12 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : products?.length ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(170px,1fr))', gap: 14 }}>
            {products.map((p, i) => (
              <RevealCard key={p._id} delay={Math.min(i * 40, 300)}>
                <label className="aram-compare-pick"><input type="checkbox" checked={compared.some(item => item._id === p._id)}
                  disabled={compared.length === 2 && !compared.some(item => item._id === p._id)}
                  onChange={() => setCompared(prev => prev.some(item => item._id === p._id) ? prev.filter(item => item._id !== p._id) : [...prev, p].slice(0,2))} />
                  {{ar:'مقارنة',en:'Compare',tr:'Karşılaştır'}[language]}</label>
                <ProductCard product={p} />
              </RevealCard>
            ))}
          </div>
        ) : (
          <div style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            gap: 14, minHeight: 260, background: 'var(--bg-card)', borderRadius: 16,
            border: '2px dashed #e0e5f0', color: 'var(--text-secondary)', padding: 40,
          }}>
            <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <PackageSearch size={36} color="#c0c8d8" />
            </div>
            <p style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-secondary)', margin: 0 }}>
              {failed
                ? ['', 'تعذّر تحميل المنتجات', 'Could not load products', 'Ürünler yüklenemedi'][column]
                : ['', 'لا توجد منتجات مطابقة', 'No matching products', 'Eşleşen ürün yok'][column]}
            </p>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: 0, textAlign: 'center' }}>
              {['', 'جرّب تعديل الفلتر أو البحث', 'Try adjusting your filters or search', 'Filtrelerinizi değiştirmeyi deneyin'][column]}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
