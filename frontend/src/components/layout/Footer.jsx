import React from 'react';
import { Link } from 'react-router-dom';
import useLangStore from '../../store/useLangStore';
import { contentService } from '../../services/contentService';
import { toWhatsAppUrl, toTelUrl, formatPhone, STORE_WHATSAPP_NUMBER, STORE_EMAIL, STORE_PHONE, STORE_INSTAGRAM_URL, STORE_TIKTOK_URL } from '../../utils/whatsapp';

const Footer = () => {
  const { language } = useLangStore();
  const [content, setContent] = React.useState(null);
  React.useEffect(() => {
    contentService.getContent().then(r => setContent(r.data)).catch(() => {});
  }, []);

  const col = { ar: 1, en: 2, tr: 3 }[language] || 2;
  const copy = {
    brand:    ['', 'ARAM', 'ARAM', 'ARAM'][col],
    sub:      ['', 'هواتف ذكية، إكسسوارات، وأكثر', 'Smartphones, accessories & more', 'Akıllı telefonlar ve aksesuarlar'][col],
    shop:     ['', 'المتجر', 'Shop', 'Mağaza'][col],
    phones:   ['', 'الهواتف', 'Phones', 'Telefonlar'][col],
    tablets:  ['', 'الأجهزة اللوحية', 'Tablets', 'Tabletler'][col],
    audio:    ['', 'الصوتيات', 'Audio', 'Ses Ürünleri'][col],
    chargers: ['', 'الشواحن', 'Chargers', 'Şarjlar'][col],
    info:     ['', 'معلومات', 'Info', 'Bilgi'][col],
    about:    ['', 'عن ARAM', 'About ARAM', 'Hakkımızda'][col],
    contact:  ['', 'تواصل معنا', 'Contact Us', 'İletişim'][col],
    rights:   ['', 'جميع الحقوق محفوظة', 'All rights reserved', 'Tüm hakları saklıdır'][col],
    follow:   ['', 'تابعنا', 'Follow us', 'Bizi takip edin'][col],
  };

  const wa = toWhatsAppUrl(content?.contactInfo?.whatsapp || STORE_WHATSAPP_NUMBER);
  const ig = content?.contactInfo?.instagram || STORE_INSTAGRAM_URL;
  const tt = content?.contactInfo?.tiktok || STORE_TIKTOK_URL;
  const email = content?.contactInfo?.email || STORE_EMAIL;
  const phone = content?.contactInfo?.phone || STORE_PHONE;
  const year = new Date().getFullYear();
  const address = content?.contactInfo?.address;
  const addressText = typeof address === 'string' ? address : address?.[language] || address?.en;

  return (
    <footer style={{
      background: 'linear-gradient(170deg,#111827 0%,#1a1a2e 60%,#0f0f1a 100%)',
      color: '#d1d5db', paddingTop: 60, paddingBottom: 32,
      borderTop: '1px solid rgba(255,255,255,.06)',
    }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px' }}>

        {/* Top grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 40, marginBottom: 48 }}>

          {/* Brand col */}
          <div>
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 26, fontWeight: 900, color: '#fff', letterSpacing: '-1px', lineHeight: 1 }}>
                ARAM
              </div>
              <div style={{ fontSize: 10, fontWeight: 700, color: '#e56b00', letterSpacing: '3px', marginTop: 2, textTransform: 'uppercase' }}>
                TELECOM
              </div>
            </div>
            <p style={{ fontSize: 13, lineHeight: 1.7, color: '#9ca3af', marginBottom: 20 }}>
              {content?.aboutUs?.[language] || copy.sub}
            </p>
            {/* Social icons */}
            <div style={{ display: 'flex', gap: 10 }}>
              {/* WhatsApp */}
              <a href={wa} target="_blank" rel="noreferrer" style={socialBtn('#25D366')}>
                <svg width="18" height="18" fill="white" viewBox="0 0 24 24"><path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766 0 1.015.266 2.008.772 2.88l-1.01 3.692 3.774-.99a5.727 5.727 0 002.231.45h.001c3.18 0 5.767-2.586 5.767-5.766 0-3.181-2.588-5.766-5.767-5.766zm0 9.773c-.859 0-1.7-.231-2.435-.668l-.174-.103-1.808.474.484-1.763-.113-.18a4.8 4.8 0 01-.734-2.569c0-2.656 2.16-4.815 4.818-4.815 2.656 0 4.816 2.158 4.816 4.815-.001 2.657-2.16 4.815-4.816 4.815zm2.636-3.606c-.144-.072-.852-.42-.984-.468-.132-.048-.228-.072-.324.072s-.372.468-.456.564-.168.108-.312.036c-.144-.072-.607-.224-1.157-.714-.428-.382-.716-.854-.8-1.022-.084-.168-.009-.259.063-.331.065-.065.144-.168.216-.252.072-.084.096-.144.144-.24a.455.455 0 00-.024-.432c-.048-.096-.324-.78-.444-1.068-.117-.281-.236-.243-.324-.248h-.276c-.096 0-.252.036-.384.18s-.504.492-.504 1.2.516 1.392.588 1.488c.072.096 1.016 1.55 2.46 2.174.344.148.613.237.822.303.345.11.659.094.907.057.279-.042.852-.348.972-.684.12-.336.12-.624.084-.684-.038-.059-.133-.083-.277-.155z"/></svg>
              </a>
              {/* Instagram */}
              <a href={ig} target="_blank" rel="noreferrer" style={socialBtn('#E1306C')}>
                <svg width="18" height="18" fill="white" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg>
              </a>
              {/* TikTok */}
              <a href={tt} target="_blank" rel="noreferrer" style={socialBtn('#010101')}>
                <svg width="18" height="18" fill="white" viewBox="0 0 24 24"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.16-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.83 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/></svg>
              </a>
            </div>
          </div>

          {/* Shop col */}
          <div>
            <h4 style={heading}>{copy.shop}</h4>
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <li><Link to="/shop?category=phones" style={footLink}>{copy.phones}</Link></li>
              <li><Link to="/shop?category=tablets" style={footLink}>{copy.tablets}</Link></li>
              <li><Link to="/shop?category=audio" style={footLink}>{copy.audio}</Link></li>
              <li><Link to="/shop?category=chargers" style={footLink}>{copy.chargers}</Link></li>
              <li><Link to="/shop?category=smartwatches" style={footLink}>Smart Watches</Link></li>
              <li><Link to="/shop?offers=1" style={{ ...footLink, color: '#f5920a', fontWeight: 700 }}>🔥 {['', 'عروض خاصة', 'Hot Deals', 'Fırsatlar'][col]}</Link></li>
            </ul>
          </div>

          {/* Info col */}
          <div>
            <h4 style={heading}>{copy.info}</h4>
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <li><Link to="/about" style={footLink}>{copy.about}</Link></li>
              <li><Link to="/contact" style={footLink}>{copy.contact}</Link></li>
              <li><Link to="/wishlist" style={footLink}>{['', 'المفضلة', 'Wishlist', 'Favoriler'][col]}</Link></li>
              <li><Link to="/cart" style={footLink}>{['', 'السلة', 'Cart', 'Sepet'][col]}</Link></li>
            </ul>
          </div>

          {/* Contact col */}
          <div>
            <h4 style={heading}>{copy.contact}</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <a href={wa} target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#25D366', textDecoration: 'none', fontSize: 14, fontWeight: 600 }}>
                <span style={{ width: 34, height: 34, borderRadius: '50%', background: 'rgba(37,211,102,.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="16" height="16" fill="#25D366" viewBox="0 0 24 24"><path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766 0 1.015.266 2.008.772 2.88l-1.01 3.692 3.774-.99a5.727 5.727 0 002.231.45h.001c3.18 0 5.767-2.586 5.767-5.766 0-3.181-2.588-5.766-5.767-5.766z"/></svg>
                </span>
                WhatsApp
              </a>
              <a href={toTelUrl(phone)} dir="ltr" style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#9ca3af', textDecoration: 'none', fontSize: 13 }}>
                <span style={{ width: 34, height: 34, borderRadius: '50%', background: 'rgba(255,255,255,.06)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="16" height="16" fill="none" stroke="#9ca3af" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.95.68l1.5 4.49a1 1 0 01-.5 1.21l-2.26 1.13a11.04 11.04 0 005.52 5.52l1.13-2.26a1 1 0 011.21-.5l4.49 1.5a1 1 0 01.68.95V19a2 2 0 01-2 2h-1C9.72 21 3 14.28 3 6V5z" /></svg>
                </span>
                {formatPhone(phone)}
              </a>
              {email && (
                <a href={`mailto:${email}`} style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#9ca3af', textDecoration: 'none', fontSize: 13 }}>
                  <span style={{ width: 34, height: 34, borderRadius: '50%', background: 'rgba(255,255,255,.06)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <svg width="16" height="16" fill="none" stroke="#9ca3af" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>
                  </span>
                  {email}
                </a>
              )}
              {addressText && (
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: 13, color: '#9ca3af' }}>
                  <span style={{ width: 34, height: 34, borderRadius: '50%', background: 'rgba(255,255,255,.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <svg width="16" height="16" fill="none" stroke="#9ca3af" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                  </span>
                  <span style={{ lineHeight: 1.5 }}>{addressText}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Divider */}
        <div style={{ height: 1, background: 'linear-gradient(90deg,transparent,rgba(255,255,255,.1),transparent)', marginBottom: 24 }} />

        {/* Bottom bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <p style={{ fontSize: 12, color: '#6b7280', margin: 0 }}>
            © {year} ARAM. {copy.rights}.
          </p>
          <div style={{ display: 'flex', gap: 16 }}>
            {['🏦 COD', '🔒 Secure', '📦 Fast'].map(tag => (
              <span key={tag} style={{ fontSize: 11, fontWeight: 700, color: '#6b7280', background: 'rgba(255,255,255,.05)', padding: '3px 10px', borderRadius: 20, border: '1px solid rgba(255,255,255,.08)' }}>{tag}</span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

const heading = { fontSize: 11, fontWeight: 800, color: '#e56b00', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: 16 };
const footLink = { color: '#9ca3af', textDecoration: 'none', fontSize: 14, transition: 'color .2s', display: 'block' };
const socialBtn = () => ({
  width: 36, height: 36, borderRadius: '50%',
  background: 'rgba(255,255,255,.08)',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  transition: 'background .2s',
  border: '1px solid rgba(255,255,255,.1)',
  cursor: 'pointer',
  textDecoration: 'none',
});

export default Footer;
