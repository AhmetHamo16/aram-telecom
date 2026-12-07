import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import ProductCard from '../../components/product/ProductCard';
import useLangStore from '../../store/useLangStore';
import { productService } from '../../services/productService';
import { indexProduct, sortItems } from '../../utils/shopCatalog';
import { sections, showcaseBrands, brandLabel as localBrand } from '../../utils/catalog';
import { productCount } from '../../utils/arCount';
import './brand.css';

const COPY = {
  ar: { home: 'الرئيسية', brands: 'الماركات', all: 'الكل', products: 'منتج', allBrands: 'كل الماركات', other: 'ماركات أخرى',
    lead: (b) => `كل ما يخص ${b} في مكان واحد: هواتف جديدة ومستعملة، شواحن، سماعات، أغطية وإكسسوارات.`,
    empty: 'لا توجد منتجات لهذه الماركة حاليًا.', error: 'تعذّر تحميل المنتجات.', retry: 'إعادة المحاولة', viewAll: 'عرض الكل',
    indexLead: 'اختر الماركة لتشاهد كل منتجاتها: هواتف، شواحن، سماعات وإكسسوارات.' },
  en: { home: 'Home', brands: 'Brands', all: 'All', products: 'products', allBrands: 'All brands', other: 'Other brands',
    lead: (b) => `Everything ${b} in one place: new and used phones, chargers, audio, cases and accessories.`,
    empty: 'No products for this brand yet.', error: 'Could not load products.', retry: 'Try again', viewAll: 'View all',
    indexLead: 'Pick a brand to see all of its products: phones, chargers, audio and accessories.' },
  tr: { home: 'Ana sayfa', brands: 'Markalar', all: 'Tümü', products: 'ürün', allBrands: 'Tüm markalar', other: 'Diğer markalar',
    lead: (b) => `${b} ile ilgili her şey tek yerde: yeni ve ikinci el telefonlar, şarj aletleri, kulaklıklar, kılıflar ve aksesuarlar.`,
    empty: 'Bu markaya ait ürün henüz yok.', error: 'Ürünler yüklenemedi.', retry: 'Tekrar dene', viewAll: 'Tümünü gör',
    indexLead: 'Tüm ürünlerini görmek için bir marka seçin: telefon, şarj, kulaklık ve aksesuar.' },
};

const brandImage = (key) => (showcaseBrands.some(([, slug]) => slug === key) ? `/aram-brand-${key}.jpg` : null);

export default function BrandPage() {
  const { brand: brandParam } = useParams();
  const brandKey = String(brandParam || '').toLowerCase();
  const [params, setParams] = useSearchParams();
  const activeSection = params.get('section') || '';
  const { language } = useLangStore();
  const t = COPY[language] || COPY.en;
  const col = { ar: 1, en: 2, tr: 3 }[language] || 2;
  const [state, setState] = useState({ status: 'loading', items: [] });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    productService.getProducts({ catalog: 1 }, { signal: controller.signal, timeout: 15000 })
      .then((result) => {
        if (!controller.signal.aborted) setState({ status: 'ready', items: Array.isArray(result.data) ? result.data : [] });
      })
      .catch(() => { if (!controller.signal.aborted) setState({ status: 'error', items: [] }); });
    return () => controller.abort();
  }, [attempt]);

  const indexed = useMemo(
    () => state.items.map((p) => indexProduct(p, language)).filter((i) => i.category && i.brand),
    [state.items, language]
  );

  // Every brand present in the catalog, most products first.
  const allBrands = useMemo(() => {
    const map = new Map();
    for (const item of indexed) {
      const key = item.brand.toLowerCase();
      const showcase = showcaseBrands.find(([, slug]) => slug === key);
      const label = showcase ? (language === 'ar' ? showcase[2] : showcase[0]) : localBrand(item.brand, language);
      const entry = map.get(key) || { key, label, count: 0 };
      entry.count += 1;
      map.set(key, entry);
    }
    return [...map.values()].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
  }, [indexed, language]);

  const brandItems = useMemo(() => indexed.filter((i) => i.brand.toLowerCase() === brandKey), [indexed, brandKey]);
  const brandLabel = allBrands.find((b) => b.key === brandKey)?.label
    || showcaseBrands.find(([, slug]) => slug === brandKey)?.[language === 'ar' ? 2 : 0]
    || brandParam;

  const groups = useMemo(() => sections
    .map(([slug, ...names]) => ({ slug, name: names[col - 1], items: sortItems(brandItems.filter((i) => i.category === slug), 'newest') }))
    .filter((g) => g.items.length), [brandItems, col]);

  useEffect(() => {
    const previous = document.title;
    document.title = `${brandKey ? brandLabel : t.brands} | ARAM Telecom`;
    return () => { document.title = previous; };
  }, [brandKey, brandLabel, t.brands]);

  const selectSection = (slug) => {
    const next = new URLSearchParams(params);
    if (slug) next.set('section', slug); else next.delete('section');
    setParams(next, { replace: true });
  };

  const crumbs = (
    <nav className="brand-crumbs" aria-label="breadcrumb">
      <Link to="/">{t.home}</Link><ChevronRight size={14} />
      {brandKey ? <><Link to="/brands">{t.brands}</Link><ChevronRight size={14} /><span>{brandLabel}</span></> : <span>{t.brands}</span>}
    </nav>
  );

  const status = state.status === 'loading'
    ? <div className="brand-status"><span className="brand-spinner" /></div>
    : state.status === 'error'
      ? <div className="brand-status"><p>{t.error}</p><button type="button" onClick={() => { setState({ status: 'loading', items: [] }); setAttempt((n) => n + 1); }}>{t.retry}</button></div>
      : null;

  /* ── All brands ── */
  if (!brandKey) {
    return (
      <main className="brand-page">
        {crumbs}
        <header className="brand-hero brand-hero-plain"><div><h1>{t.allBrands}</h1><p>{t.indexLead}</p></div></header>
        {status || (
          <div className="brand-index">
            {allBrands.map((b) => (
              <Link key={b.key} to={`/brand/${encodeURIComponent(b.key)}`} className="brand-index-card">
                {brandImage(b.key) ? <img src={brandImage(b.key)} alt="" loading="lazy" /> : <span className="brand-index-mark" dir="ltr">{b.label}</span>}
                <strong>{b.label}</strong><small>{productCount(b.count, language, t.products)}</small>
              </Link>
            ))}
          </div>
        )}
      </main>
    );
  }

  /* ── One brand ── */
  const visibleGroups = activeSection ? groups.filter((g) => g.slug === activeSection) : groups;
  return (
    <main className="brand-page">
      {crumbs}
      <header className={'brand-hero' + (brandImage(brandKey) ? '' : ' brand-hero-plain')}>
        {brandImage(brandKey) && <img src={brandImage(brandKey)} alt="" />}
        <div>
          <h1 dir="auto">{brandLabel}</h1>
          <p>{t.lead(brandLabel)}</p>
          {state.status === 'ready' && <span className="brand-count">{productCount(brandItems.length, language, t.products)}</span>}
        </div>
      </header>

      {status || (brandItems.length === 0 ? <p className="brand-empty">{t.empty}</p> : (
        <>
          <div className="brand-tabs" role="tablist">
            <button type="button" role="tab" aria-selected={!activeSection} onClick={() => selectSection('')}>
              {t.all} <span>{brandItems.length}</span>
            </button>
            {groups.map((g) => (
              <button key={g.slug} type="button" role="tab" aria-selected={activeSection === g.slug} onClick={() => selectSection(g.slug)}>
                {g.name} <span>{g.items.length}</span>
              </button>
            ))}
          </div>
          {visibleGroups.map((g) => (
            <section key={g.slug} className="brand-group">
              <header>
                <h2>{g.name}</h2>
                <Link to={`/shop?category=${g.slug}&brand=${encodeURIComponent(brandKey)}`}>{t.viewAll}</Link>
              </header>
              <div className="brand-grid">
                {(activeSection ? g.items : g.items.slice(0, 8)).map((item) => <ProductCard key={item.p._id} product={item.p} />)}
              </div>
            </section>
          ))}
        </>
      ))}

      {allBrands.length > 1 && (
        <nav className="brand-others" aria-label={t.other}>
          <h2>{t.other}</h2>
          <div>{allBrands.filter((b) => b.key !== brandKey).map((b) => <Link key={b.key} to={`/brand/${encodeURIComponent(b.key)}`}>{b.label}</Link>)}</div>
        </nav>
      )}
    </main>
  );
}
