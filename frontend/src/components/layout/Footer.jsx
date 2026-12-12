import React from 'react';
import { Link } from 'react-router-dom';
import useLangStore from '../../store/useLangStore';
import { useFilledSections, hasSection, accessoriesLink } from '../../store/useCatalogSections';
import { contentService } from '../../services/contentService';
import { toWhatsAppUrl, toTelUrl, formatPhone, STORE_WHATSAPP_NUMBER, STORE_EMAIL, STORE_PHONE, STORE_INSTAGRAM_URL, STORE_TIKTOK_URL, STORE_ADDRESS, STORE_MAPS_URL, STORE_DIRECTIONS_URL, storeMapEmbedUrl } from '../../utils/whatsapp';

const TEXT = {
  ar: {
    sub: 'محل موبايلات في بورصة: أجهزة جديدة ومستعملة، بلايستيشن وإكسسوارات.',
    shop: 'المتجر', info: 'معلومات', contact: 'تواصل معنا',
    phones: 'موبايلات جديدة', used: 'موبايلات مستعملة', playstation: 'بلايستيشن', tablets: 'تابلت', accessories: 'إكسسوارات', offers: 'العروض',
    about: 'من نحن', contactPage: 'اتصل بنا', privacy: 'سياسة الخصوصية', brands: 'الماركات',
    rights: 'جميع الحقوق محفوظة',
    visit: 'زورونا في المحل', directions: 'الاتجاهات', openMap: 'افتح في خرائط Google', mapTitle: 'موقع محل ARAM على الخريطة',
  },
  en: {
    sub: 'Phone shop in Bursa: new and used phones, PlayStation and accessories.',
    shop: 'Shop', info: 'Information', contact: 'Contact',
    phones: 'New phones', used: 'Used phones', playstation: 'PlayStation', tablets: 'Tablets', accessories: 'Accessories', offers: 'Deals',
    about: 'About us', contactPage: 'Contact us', privacy: 'Privacy policy', brands: 'Brands',
    rights: 'All rights reserved',
    visit: 'Visit our shop', directions: 'Directions', openMap: 'Open in Google Maps', mapTitle: 'ARAM shop location on the map',
  },
  tr: {
    sub: "Bursa'da telefon mağazası: sıfır ve ikinci el telefon, PlayStation ve aksesuar.",
    shop: 'Mağaza', info: 'Bilgi', contact: 'İletişim',
    phones: 'Sıfır telefonlar', used: 'İkinci el telefonlar', playstation: 'PlayStation', tablets: 'Tabletler', accessories: 'Aksesuarlar', offers: 'Fırsatlar',
    about: 'Hakkımızda', contactPage: 'Bize ulaşın', privacy: 'Gizlilik politikası', brands: 'Markalar',
    rights: 'Tüm hakları saklıdır',
    visit: 'Mağazamızı ziyaret edin', directions: 'Yol tarifi', openMap: 'Google Haritalar’da aç', mapTitle: 'ARAM mağazasının haritadaki konumu',
  },
};

const Footer = () => {
  const { language } = useLangStore();
  const t = TEXT[language] || TEXT.tr;
  const filled = useFilledSections();
  const accessoriesTo = accessoriesLink(filled);
  const [content, setContent] = React.useState(null);
  React.useEffect(() => {
    contentService.getContent().then((r) => setContent(r.data)).catch(() => {});
  }, []);

  const wa = toWhatsAppUrl(content?.contactInfo?.whatsapp || STORE_WHATSAPP_NUMBER);
  const ig = content?.contactInfo?.instagram || STORE_INSTAGRAM_URL;
  const tt = content?.contactInfo?.tiktok || STORE_TIKTOK_URL;
  const email = content?.contactInfo?.email || STORE_EMAIL;
  const phone = content?.contactInfo?.phone || STORE_PHONE;
  const address = content?.contactInfo?.address;
  const addressText = (typeof address === 'string' ? address : address?.[language] || address?.tr || address?.en) || STORE_ADDRESS;
  const about = content?.aboutUs?.[language];
  const year = new Date().getFullYear();

  const shopLinks = [
    ...[['phones', t.phones], ['used-phones', t.used], ['playstation', t.playstation], ['tablets', t.tablets]]
      .filter(([slug]) => hasSection(filled, slug)).map(([slug, label]) => [`/shop?category=${slug}`, label]),
    ...(accessoriesTo ? [[accessoriesTo, t.accessories]] : []),
    ['/shop?offers=1', t.offers],
  ];
  const infoLinks = [
    ['/about', t.about],
    ['/brands', t.brands],
    ['/contact', t.contactPage],
    ['/privacy', t.privacy],
  ];

  return (
    <footer className="aram-footer">
      <div className="aram-footer__inner">
        <div className="aram-footer__grid">
          <div>
            <Link to="/" className="aram-footer__logo" aria-label="ARAM Telecom">
              ARAM<span>TELECOM</span>
            </Link>
            <p className="aram-footer__about">{about && about.length < 220 ? about : t.sub}</p>
          </div>

          <nav aria-label={t.shop}>
            <h4>{t.shop}</h4>
            <ul>{shopLinks.map(([to, label]) => <li key={to}><Link to={to}>{label}</Link></li>)}</ul>
          </nav>

          <nav aria-label={t.info}>
            <h4>{t.info}</h4>
            <ul>{infoLinks.map(([to, label]) => <li key={to}><Link to={to}>{label}</Link></li>)}</ul>
          </nav>

          <div>
            <h4>{t.contact}</h4>
            <ul>
              <li><a href={toTelUrl(phone)} dir="ltr">{formatPhone(phone)}</a></li>
              <li><a href={wa} target="_blank" rel="noreferrer">WhatsApp</a></li>
              {email ? <li><a href={`mailto:${email}`}>{email}</a></li> : null}
            </ul>
          </div>
        </div>

        <section className="aram-footer__map" aria-label={t.visit}>
          <div className="aram-footer__map-info">
            <h4>{t.visit}</h4>
            <p className="aram-footer__address">{addressText}</p>
            <div className="aram-footer__map-actions">
              <a href={STORE_DIRECTIONS_URL} target="_blank" rel="noreferrer" className="aram-footer__map-btn">{t.directions}</a>
              <a href={STORE_MAPS_URL} target="_blank" rel="noreferrer">{t.openMap}</a>
            </div>
          </div>
          <iframe
            className="aram-footer__map-frame"
            title={t.mapTitle}
            src={storeMapEmbedUrl(language)}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </section>

        <div className="aram-footer__bottom">
          <p>© {year} ARAM Telecom. {t.rights}.</p>
          <p className="aram-footer__social">
            {ig ? <a href={ig} target="_blank" rel="noreferrer">Instagram</a> : null}
            {tt ? <a href={tt} target="_blank" rel="noreferrer">TikTok</a> : null}
            <Link to="/privacy">{t.privacy}</Link>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
