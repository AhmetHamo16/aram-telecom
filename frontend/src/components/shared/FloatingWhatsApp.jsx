import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../../services/api';
import { normalizeWhatsAppNumber, STORE_WHATSAPP_NUMBER, STORE_INSTAGRAM_URL, STORE_TIKTOK_URL } from '../../utils/whatsapp';
import useLangStore from '../../store/useLangStore';

const IG_PATH = 'M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z';
const TT_PATH = 'M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.16-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.83 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z';
// Round buttons stacked above the WhatsApp one.
const socialFab = {
  width: 50, height: 50, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
  boxShadow: '0 6px 20px rgba(0,0,0,.25)', transition: 'transform .2s cubic-bezier(.34,1.56,.64,1)',
};

const FloatingWhatsApp = () => {
  const [waNumber, setWaNumber] = useState(STORE_WHATSAPP_NUMBER);
  const [social, setSocial] = useState({ instagram: STORE_INSTAGRAM_URL, tiktok: STORE_TIKTOK_URL });
  const [open, setOpen] = useState(false);
  const { language } = useLangStore();
  const { pathname } = useLocation();
  const hidden = /^\/(admin|cashier)(\/|$)/.test(pathname);

  useEffect(() => {
    api.get('/content').then(res => {
      const info = res.data?.data?.contactInfo || res.data?.contactInfo || {};
      if (info.whatsapp) setWaNumber(info.whatsapp);
      setSocial({ instagram: info.instagram || STORE_INSTAGRAM_URL, tiktok: info.tiktok || STORE_TIKTOK_URL });
    }).catch(() => {});
  }, []);

  const cleanNumber = normalizeWhatsAppNumber(waNumber);

  const labels = {
    ar: { greet: 'ARAM Telecom', msg: 'اسألنا عن أي جهاز أو سعر على واتساب.', cta: 'راسلنا' },
    en: { greet: 'ARAM Telecom', msg: 'Ask us about any phone or price on WhatsApp.', cta: 'Message us' },
    tr: { greet: 'ARAM Telecom', msg: 'Telefon ve fiyatlar için WhatsApp\'tan yazın.', cta: 'Yazın' },
  };
  const copy = labels[language] || labels.en;

  if (hidden) return null;
  return (
    <div className={`aram-wa-floating${pathname.startsWith('/checkout') ? ' is-checkout' : ''}`} style={{ position: 'fixed', bottom: 'var(--aram-fab-bottom, 24px)', right: 16, zIndex: 130, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 12, direction: 'ltr' }}>
      {/* Chat bubble */}
      {open && (
        <div dir={language === 'ar' ? 'rtl' : 'ltr'} style={{
          background: '#fff', borderRadius: 16,
          boxShadow: '0 8px 40px rgba(0,0,0,.18)',
          padding: '16px 18px', width: 240,
          animation: 'waBubble .3s cubic-bezier(.34,1.56,.64,1)',
          border: '1px solid #e8e8e8',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
            <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'linear-gradient(135deg,#25D366,#128C7E)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <svg width="22" height="22" fill="white" viewBox="0 0 24 24"><path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766 0 1.015.266 2.008.772 2.88l-1.01 3.692 3.774-.99a5.727 5.727 0 002.231.45h.001c3.18 0 5.767-2.586 5.767-5.766 0-3.181-2.588-5.766-5.767-5.766z"/></svg>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 800, fontSize: 13, color: '#1a1a2e' }}>ARAM</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#25D366' }}>
                <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#25D366', display: 'inline-block' }}></span>
                Online
              </div>
            </div>
            <button onClick={() => setOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#bbb', fontSize: 20, lineHeight: 1, padding: 0 }}>×</button>
          </div>
          <div style={{ background: '#f0f9f1', borderRadius: '4px 12px 12px 12px', padding: '10px 12px', marginBottom: 12 }}>
            <p style={{ fontSize: 13, fontWeight: 700, color: '#1a1a2e', margin: '0 0 3px' }}>{copy.greet}</p>
            <p style={{ fontSize: 12, color: '#555', margin: 0, lineHeight: 1.5 }}>{copy.msg}</p>
          </div>
          <a
            href={`https://wa.me/${cleanNumber}`}
            target="_blank"
            rel="noreferrer"
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              background: 'linear-gradient(135deg,#25D366,#20bd5a)',
              color: '#fff', textDecoration: 'none',
              borderRadius: 10, padding: '10px 16px',
              fontWeight: 700, fontSize: 13,
              boxShadow: '0 4px 14px rgba(37,211,102,.4)',
            }}
          >
            {copy.cta}
          </a>
          {/* On phones the Instagram/TikTok buttons live here instead of the stack. */}
          {(social.instagram || social.tiktok) && (
            <div className="aram-wa-bubble-socials" style={{ gap: 8, marginTop: 8 }}>
              {social.instagram && (
                <a href={social.instagram} target="_blank" rel="noopener noreferrer"
                  style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: 44, borderRadius: 10, color: '#fff', textDecoration: 'none', fontWeight: 700, fontSize: 13, background: 'radial-gradient(circle at 30% 107%,#fdf497 0%,#fd5949 45%,#d6249f 60%,#285aeb 90%)' }}>
                  <svg width="18" height="18" fill="white" viewBox="0 0 24 24" aria-hidden="true"><path d={IG_PATH} /></svg>
                  Instagram
                </a>
              )}
              {social.tiktok && (
                <a href={social.tiktok} target="_blank" rel="noopener noreferrer"
                  style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: 44, borderRadius: 10, color: '#fff', textDecoration: 'none', fontWeight: 700, fontSize: 13, background: '#000' }}>
                  <svg width="16" height="16" fill="white" viewBox="0 0 24 24" aria-hidden="true"><path d={TT_PATH} /></svg>
                  TikTok
                </a>
              )}
            </div>
          )}
        </div>
      )}

      {social.instagram && (
        <a href={social.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="aram-social-fab"
          style={{ ...socialFab, background: 'radial-gradient(circle at 30% 107%,#fdf497 0%,#fd5949 45%,#d6249f 60%,#285aeb 90%)', boxShadow: '0 6px 20px rgba(214,36,159,.4)' }}>
          <svg width="24" height="24" fill="white" viewBox="0 0 24 24" aria-hidden="true"><path d={IG_PATH} /></svg>
        </a>
      )}
      {social.tiktok && (
        <a href={social.tiktok} target="_blank" rel="noopener noreferrer" aria-label="TikTok" className="aram-social-fab"
          style={{ ...socialFab, background: '#000', boxShadow: '-2px -2px 0 rgba(37,244,238,.55), 2px 2px 0 rgba(254,44,85,.55), 0 6px 20px rgba(0,0,0,.3)' }}>
          <svg width="22" height="22" fill="white" viewBox="0 0 24 24" aria-hidden="true"><path d={TT_PATH} /></svg>
        </a>
      )}

      {/* FAB */}
      <button
        className="aram-wa-fab"
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        style={{
          width: 58, height: 58, borderRadius: '50%',
          background: 'linear-gradient(135deg,#25D366,#128C7E)',
          border: 'none', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 6px 24px rgba(37,211,102,.5)',
          position: 'relative',
          transition: 'transform .2s cubic-bezier(.34,1.56,.64,1)',
          transform: open ? 'scale(1.1)' : 'scale(1)',
        }}
        aria-label="WhatsApp"
      >
        <span style={{
          position: 'absolute', inset: -6, borderRadius: '50%',
          border: '2px solid rgba(37,211,102,.4)',
          animation: 'waPulse 2s ease-out infinite',
          pointerEvents: 'none',
        }} />
        <svg width="28" height="28" fill="white" viewBox="0 0 24 24">
          <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766 0 1.015.266 2.008.772 2.88l-1.01 3.692 3.774-.99a5.727 5.727 0 002.231.45h.001c3.18 0 5.767-2.586 5.767-5.766 0-3.181-2.588-5.766-5.767-5.766zm0 9.773c-.859 0-1.7-.231-2.435-.668l-.174-.103-1.808.474.484-1.763-.113-.18a4.8 4.8 0 01-.734-2.569c0-2.656 2.16-4.815 4.818-4.815 2.656 0 4.816 2.158 4.816 4.815-.001 2.657-2.16 4.815-4.816 4.815zm2.636-3.606c-.144-.072-.852-.42-.984-.468-.132-.048-.228-.072-.324.072s-.372.468-.456.564-.168.108-.312.036c-.144-.072-.607-.224-1.157-.714-.428-.382-.716-.854-.8-1.022-.084-.168-.009-.259.063-.331.065-.065.144-.168.216-.252.072-.084.096-.144.144-.24a.455.455 0 00-.024-.432c-.048-.096-.324-.78-.444-1.068-.117-.281-.236-.243-.324-.248h-.276c-.096 0-.252.036-.384.18s-.504.492-.504 1.2.516 1.392.588 1.488c.072.096 1.016 1.55 2.46 2.174.344.148.613.237.822.303.345.11.659.094.907.057.279-.042.852-.348.972-.684.12-.336.12-.624.084-.684-.038-.059-.133-.083-.277-.155z"/>
        </svg>
        <style>{`
          .aram-social-fab:hover{transform:scale(1.08)}
          @keyframes waPulse{0%{transform:scale(1);opacity:.8}100%{transform:scale(1.8);opacity:0}}
          @keyframes waBubble{0%{transform:scale(.8) translateY(10px);opacity:0}100%{transform:scale(1) translateY(0);opacity:1}}
        `}</style>
      </button>
    </div>
  );
};

export default FloatingWhatsApp;
