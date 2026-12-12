import React, { useState, useEffect } from 'react';
import useLangStore from '../../store/useLangStore';

const BackToTop = () => {
  const [visible, setVisible] = useState(false);
  const { language } = useLangStore();
  const [scrollPct, setScrollPct] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const scrolled = window.scrollY;
      const total = document.documentElement.scrollHeight - window.innerHeight;
      setScrollPct(total > 0 ? Math.round((scrolled / total) * 100) : 0);
      setVisible(scrolled > 350);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const size = 52;
  const r = 22;
  const circ = 2 * Math.PI * r;
  const dash = circ - (scrollPct / 100) * circ;

  return (
    <button
      className="aram-top-float"
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
      onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })}
      aria-label={{ar:'الرجوع للأعلى',en:'Back to top',tr:'Başa dön'}[language]}
      style={{
        position: 'fixed', bottom: 'var(--aram-fab-bottom, 20px)', left: 16, zIndex: 90,
        width: size, height: size, borderRadius: '50%',
        background: '#1a1a2e', border: 'none', cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: '0 4px 20px rgba(26,26,46,.35)',
        opacity: visible ? 1 : 0,
        transform: visible ? 'scale(1)' : 'scale(0.6)',
        transition: 'opacity .3s, transform .3s cubic-bezier(.34,1.56,.64,1)',
        pointerEvents: visible ? 'auto' : 'none',
      }}
    >
      {/* progress ring */}
      <svg
        style={{ position: 'absolute', top: 0, left: 0, transform: 'rotate(-90deg)' }}
        width={size} height={size} viewBox={`0 0 ${size} ${size}`}
      >
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="3" />
        <circle
          cx={size/2} cy={size/2} r={r} fill="none"
          stroke="#e56b00" strokeWidth="3"
          strokeDasharray={circ}
          strokeDashoffset={dash}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset .3s' }}
        />
      </svg>
      <svg width="16" height="16" fill="none" stroke="white" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 10l7-7m0 0l7 7m-7-7v18" />
      </svg>
    </button>
  );
};

export default BackToTop;
