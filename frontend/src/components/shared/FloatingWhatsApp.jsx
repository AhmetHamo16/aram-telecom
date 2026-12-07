import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../../services/api';
import { normalizeWhatsAppNumber, STORE_WHATSAPP_NUMBER } from '../../utils/whatsapp';
import useLangStore from '../../store/useLangStore';

const FloatingWhatsApp = () => {
  const [waNumber, setWaNumber] = useState(STORE_WHATSAPP_NUMBER);
  const [open, setOpen] = useState(false);
  const { language } = useLangStore();
  const { pathname } = useLocation();
  const hidden = /^\/(admin|cashier)(\/|$)/.test(pathname);

  useEffect(() => {
    api.get('/content').then(res => {
      const wa = res.data?.data?.contactInfo?.whatsapp || res.data?.contactInfo?.whatsapp;
      if (wa) setWaNumber(wa);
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
    <div className="aram-wa-floating" style={{ position: 'fixed', bottom: 'var(--aram-fab-bottom, 24px)', right: 16, zIndex: 130, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 12 }}>
      {/* Chat bubble */}
      {open && (
        <div style={{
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
        </div>
      )}

      {/* FAB */}
      <button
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
          @keyframes waPulse{0%{transform:scale(1);opacity:.8}100%{transform:scale(1.8);opacity:0}}
          @keyframes waBubble{0%{transform:scale(.8) translateY(10px);opacity:0}100%{transform:scale(1) translateY(0);opacity:1}}
        `}</style>
      </button>
    </div>
  );
};

export default FloatingWhatsApp;
