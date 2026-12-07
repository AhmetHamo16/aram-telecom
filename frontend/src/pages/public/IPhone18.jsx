import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Banknote, MessageCircle, Store } from 'lucide-react';
import useLangStore from '../../store/useLangStore';
import { STORE_WHATSAPP_NUMBER } from '../../utils/whatsapp';
import './iphone18.css';

const TEXT = {
  ar: {
    title: 'آيفون 18',
    heroLine: 'الجيل الجديد، الآن في ARAM Telecom.',
    scrollHint: 'مرّر للأسفل',
    statement: 'لون بوردو عميق، إطار بلمسة معدنية، وكاميرا بتفاصيل أوضح. آيفون 18 كما يجب أن تراه: عن قرب.',
    cameraKicker: 'الكاميرا',
    cameraTitle: 'كل تفصيلة واضحة.',
    frameKicker: 'التصميم',
    frameTitle: 'إطار ناعم، وأزرار مصقولة بعناية.',
    studioKicker: 'متوفر لدينا',
    studioTitle: 'جرّبه بنفسك في المحل.',
    studioText: 'زورنا في بورصة أو اطلبه أونلاين وادفع عند الاستلام.',
    perks: [
      ['الدفع عند الاستلام', 'لا حاجة لبطاقة بنكية.'],
      ['اسأل قبل أن تشتري', 'نجيبك على واتساب عن السعر واللون والتوفر.'],
      ['محل في بورصة', 'تعال وشاهد الجهاز قبل الشراء.'],
    ],
    ctaTitle: 'تريد آيفون 18؟',
    ctaText: 'راسلنا لتعرف السعر والألوان المتوفرة اليوم.',
    whatsapp: 'اسأل على واتساب',
    browse: 'تصفّح أجهزة آيفون',
    waMessage: 'مرحبًا، أريد الاستفسار عن آيفون 18.',
    alt: 'آيفون 18 باللون البوردو',
  },
  en: {
    title: 'iPhone 18',
    heroLine: 'The new generation, now at ARAM Telecom.',
    scrollHint: 'Scroll down',
    statement: 'A deep burgundy finish, a metal-touch frame and a camera that catches more detail. iPhone 18 the way it should be seen: up close.',
    cameraKicker: 'Camera',
    cameraTitle: 'Every detail, sharp.',
    frameKicker: 'Design',
    frameTitle: 'A smooth frame and carefully polished buttons.',
    studioKicker: 'In store',
    studioTitle: 'Try it yourself at the shop.',
    studioText: 'Visit us in Bursa, or order online and pay on delivery.',
    perks: [
      ['Pay on delivery', 'No card needed.'],
      ['Ask before you buy', 'We answer on WhatsApp about price, colour and stock.'],
      ['Shop in Bursa', 'Come and see the phone before you buy.'],
    ],
    ctaTitle: 'Want an iPhone 18?',
    ctaText: 'Message us for today’s price and available colours.',
    whatsapp: 'Ask on WhatsApp',
    browse: 'Browse iPhones',
    waMessage: 'Hello, I would like to ask about the iPhone 18.',
    alt: 'iPhone 18 in burgundy',
  },
  tr: {
    title: 'iPhone 18',
    heroLine: 'Yeni nesil, şimdi ARAM Telecom’da.',
    scrollHint: 'Aşağı kaydırın',
    statement: 'Derin bordo renk, metal dokulu çerçeve ve daha net detaylar yakalayan kamera. iPhone 18’i olması gerektiği gibi görün: yakından.',
    cameraKicker: 'Kamera',
    cameraTitle: 'Her detay net.',
    frameKicker: 'Tasarım',
    frameTitle: 'Pürüzsüz çerçeve, özenle parlatılmış tuşlar.',
    studioKicker: 'Mağazada',
    studioTitle: 'Mağazada kendiniz deneyin.',
    studioText: 'Bursa’daki mağazamıza gelin ya da online sipariş verip kapıda ödeyin.',
    perks: [
      ['Kapıda ödeme', 'Kart gerekmez.'],
      ['Satın almadan önce sorun', 'Fiyat, renk ve stok için WhatsApp’tan yanıtlıyoruz.'],
      ['Bursa’da mağaza', 'Almadan önce gelip telefonu görün.'],
    ],
    ctaTitle: 'iPhone 18 mi istiyorsunuz?',
    ctaText: 'Bugünkü fiyat ve mevcut renkler için bize yazın.',
    whatsapp: 'WhatsApp’tan sorun',
    browse: 'iPhone’lara göz atın',
    waMessage: 'Merhaba, iPhone 18 hakkında bilgi almak istiyorum.',
    alt: 'Bordo renk iPhone 18',
  },
};

const PERK_ICONS = [Banknote, MessageCircle, Store];

// Sets --p (0 → 1) on every [data-scroll] section as it scrolls through the viewport,
// and adds .is-in to [data-reveal] elements when they come into view.
function useScrollScenes(rootRef) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const scenes = [...root.querySelectorAll('[data-scroll]')];
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const reveals = [...root.querySelectorAll('[data-reveal]')];

    let frame = 0;
    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      // The site header is sticky, so pinned scenes stick just below it.
      const header = document.querySelector('nav.sticky, header');
      const top = header && getComputedStyle(header).position === 'sticky' ? Math.max(0, Math.round(header.getBoundingClientRect().bottom)) : 0;
      root.style.setProperty('--i18-top', `${top}px`);
      for (const el of scenes) {
        const rect = el.getBoundingClientRect();
        const distance = el.dataset.scroll === 'pass' ? rect.height + vh : rect.height - (vh - top);
        const travelled = el.dataset.scroll === 'pass' ? vh - rect.top : top - rect.top;
        const p = reduced ? Number(el.dataset.rest ?? 1) : Math.min(1, Math.max(0, travelled / Math.max(1, distance)));
        el.style.setProperty('--p', p.toFixed(4));
      }
      for (const el of reveals) {
        if (!el.classList.contains('is-in') && el.getBoundingClientRect().top < vh * 0.88) el.classList.add('is-in');
      }
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [rootRef]);
}

export default function IPhone18() {
  const language = useLangStore((state) => state.language);
  const t = TEXT[language] || TEXT.ar;
  const rootRef = useRef(null);
  useScrollScenes(rootRef);

  useEffect(() => {
    const previous = document.title;
    document.title = `${t.title} | ARAM Telecom`;
    return () => { document.title = previous; };
  }, [t.title]);

  const words = t.statement.split(' ');
  const waLink = `https://wa.me/${STORE_WHATSAPP_NUMBER}?text=${encodeURIComponent(t.waMessage)}`;

  return (
    <div className="i18" ref={rootRef}>
      <section className="i18-hero" data-scroll="pin" data-rest="0">
        <div className="i18-pin">
          <span className="i18-hero__num" aria-hidden="true">18</span>
          <div className="i18-hero__rise">
            <img className="i18-hero__phone" src="/aram-iphone18-bordo.webp" alt={t.alt} width="525" height="587" fetchPriority="high" />
          </div>
          <div className="i18-hero__copy">
            <h1>{t.title}</h1>
            <p>{t.heroLine}</p>
          </div>
          <span className="i18-hero__hint" aria-hidden="true">{t.scrollHint}</span>
        </div>
      </section>

      <section className="i18-statement" data-scroll="pin" style={{ '--n': words.length }}>
        <div className="i18-pin i18-pin--text">
          <p aria-label={t.statement}>
            {words.map((word, i) => <span key={i} style={{ '--i': i }} aria-hidden="true">{word} </span>)}
          </p>
        </div>
      </section>

      <section className="i18-camera" data-scroll="pin">
        <div className="i18-pin">
          <div className="i18-camera__frame">
            <img src="/aram-iphone18-bordo.webp" alt="" width="525" height="587" loading="lazy" />
          </div>
          <div className="i18-camera__copy">
            <span>{t.cameraKicker}</span>
            <h2>{t.cameraTitle}</h2>
          </div>
        </div>
      </section>

      <section className="i18-frame" data-scroll="pass">
        <div className="i18-frame__copy" data-reveal>
          <span>{t.frameKicker}</span>
          <h2>{t.frameTitle}</h2>
        </div>
        <div className="i18-frame__media">
          <img src="/aram-frame-detail.webp" alt="" width="2172" height="724" loading="lazy" />
        </div>
      </section>

      <section className="i18-studio" data-scroll="pass">
        <img src="/aram-18-studio.webp" alt="" width="2172" height="724" loading="lazy" />
        <div className="i18-studio__copy" data-reveal>
          <span>{t.studioKicker}</span>
          <h2>{t.studioTitle}</h2>
          <p>{t.studioText}</p>
        </div>
      </section>

      <section className="i18-perks">
        {t.perks.map(([title, text], i) => (
          <div key={title} className="i18-perk" data-reveal style={{ '--d': `${i * 120}ms` }}>
            {React.createElement(PERK_ICONS[i], { size: 26, 'aria-hidden': 'true' })}
            <strong>{title}</strong>
            <span>{text}</span>
          </div>
        ))}
      </section>

      <section className="i18-cta" data-reveal>
        <h2>{t.ctaTitle}</h2>
        <p>{t.ctaText}</p>
        <div>
          <a href={waLink} target="_blank" rel="noopener noreferrer" className="i18-btn i18-btn--primary">{t.whatsapp}</a>
          <Link to="/brand/iphone" className="i18-btn">{t.browse}</Link>
        </div>
      </section>
    </div>
  );
}
