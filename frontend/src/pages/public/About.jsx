// "About us": what the shop sells, how ordering works and where to find it.
// The intro can be replaced from the admin panel (store content → store intro).
import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { Smartphone, RefreshCcw, Gamepad2, Headphones, Banknote, MessageCircle, ShieldCheck, MapPin } from 'lucide-react';
import useLangStore from '../../store/useLangStore';
import usePageTitle from '../../hooks/usePageTitle';
import StorePolicies from '../../components/shared/StorePolicies';
import { StoreContent } from '../../utils/storeInfo';
import { toWhatsAppUrl, toTelUrl, formatPhone, STORE_PHONE, STORE_EMAIL } from '../../utils/whatsapp';

const ADDRESS = 'Çırpan Mah. San Sk. No: 23/A, 16050 Osmangazi/Bursa';
const MAP_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`ARAM Telekom, ${ADDRESS}`)}`;

const COPY = {
  ar: {
    title: 'من نحن',
    intro: 'آرام للاتصالات محل هواتف في أوسمانغازي، بورصة. نبيع الهواتف الجديدة والمستعملة، أجهزة بلايستيشن وألعابها، وإكسسوارات الموبايل، ونوصل الطلبات مع الدفع عند الاستلام.',
    offerTitle: 'ماذا نبيع',
    offer: [
      ['هواتف جديدة', 'سامسونج وآيفون وشاومي وغيرها، ومدة الضمان مكتوبة في صفحة كل منتج.'],
      ['هواتف مستعملة مفحوصة', 'نفحص كل جهاز قبل البيع، وحالته مكتوبة في صفحة المنتج.'],
      ['بلايستيشن وألعاب', 'أجهزة، أذرع تحكم، ألعاب وإكسسوارات.'],
      ['إكسسوارات', 'شواحن وكابلات، سماعات، أغطية وواقيات شاشة.'],
    ],
    whyTitle: 'كيف نعمل',
    why: [
      ['الدفع عند الاستلام', 'لا تحتاج بطاقة بنكية: تدفع عندما يصلك الطلب.'],
      ['اسأل قبل أن تشتري', 'راسلنا على واتساب عن أي جهاز أو سعر قبل الطلب.'],
      ['حالة الجهاز واضحة', 'نكتب حالة كل جهاز مستعمل كما هي، بدون مفاجآت.'],
    ],
    visitTitle: 'زورونا',
    map: 'افتح على الخريطة',
    whatsapp: 'راسلنا على واتساب',
    contact: 'كل طرق التواصل',
  },
  en: {
    title: 'About us',
    intro: 'ARAM Telecom is a phone shop in Osmangazi, Bursa. We sell new and used phones, PlayStation consoles and games, and mobile accessories, and we deliver orders with cash on delivery.',
    offerTitle: 'What we sell',
    offer: [
      ['New phones', 'Samsung, iPhone, Xiaomi and more; the warranty is listed on each product page.'],
      ['Inspected used phones', 'Every device is checked before sale, and its condition is written on the product page.'],
      ['PlayStation and games', 'Consoles, controllers, games and accessories.'],
      ['Accessories', 'Chargers and cables, headphones, cases and screen protectors.'],
    ],
    whyTitle: 'How we work',
    why: [
      ['Cash on delivery', 'No bank card needed: you pay when the order arrives.'],
      ['Ask before you buy', 'Message us on WhatsApp about any device or price before ordering.'],
      ['Honest condition', 'We describe every used device as it is, with no surprises.'],
    ],
    visitTitle: 'Visit us',
    map: 'Open in maps',
    whatsapp: 'Message us on WhatsApp',
    contact: 'All contact options',
  },
  tr: {
    title: 'Hakkımızda',
    intro: 'ARAM Telecom, Bursa Osmangazi’de bir telefon mağazasıdır. Yeni ve ikinci el telefonlar, PlayStation konsol ve oyunları ile mobil aksesuarlar satıyor, siparişleri kapıda ödeme ile teslim ediyoruz.',
    offerTitle: 'Neler satıyoruz',
    offer: [
      ['Yeni telefonlar', 'Samsung, iPhone, Xiaomi ve diğerleri; garanti süresi her ürün sayfasında yazar.'],
      ['Kontrol edilmiş ikinci el', 'Her cihaz satıştan önce kontrol edilir, durumu ürün sayfasında yazar.'],
      ['PlayStation ve oyunlar', 'Konsol, kol, oyun ve aksesuarlar.'],
      ['Aksesuarlar', 'Şarj aleti ve kablo, kulaklık, kılıf ve ekran koruyucu.'],
    ],
    whyTitle: 'Nasıl çalışıyoruz',
    why: [
      ['Kapıda ödeme', 'Banka kartı gerekmez: siparişiniz gelince ödersiniz.'],
      ['Almadan önce sorun', 'Sipariş vermeden önce her cihaz ve fiyat için WhatsApp’tan yazın.'],
      ['Açık cihaz durumu', 'Her ikinci el cihazı olduğu gibi anlatıyoruz, sürpriz yok.'],
    ],
    visitTitle: 'Bizi ziyaret edin',
    map: 'Haritada aç',
    whatsapp: 'WhatsApp’tan yazın',
    contact: 'Tüm iletişim yolları',
  },
};

const OFFER_ICONS = [Smartphone, RefreshCcw, Gamepad2, Headphones];
const WHY_ICONS = [Banknote, MessageCircle, ShieldCheck];

export default function About() {
  const { language } = useLangStore();
  const t = COPY[language] || COPY.ar;
  const content = useContext(StoreContent);
  usePageTitle(t.title);
  const intro = content?.contactInfo?.storeIntro?.[language] || t.intro;
  const phone = content?.contactInfo?.phone || STORE_PHONE;
  const email = content?.contactInfo?.email || STORE_EMAIL;

  return (
    <section className="mx-auto max-w-5xl px-5 py-12">
      <h1 className="mb-4 text-3xl font-bold">{t.title}</h1>
      <p className="mb-10 max-w-3xl whitespace-pre-line text-lg leading-8 opacity-90">{intro}</p>

      <h2 className="mb-4 text-xl font-bold">{t.offerTitle}</h2>
      <ul className="mb-10 grid gap-4 sm:grid-cols-2">
        {t.offer.map(([title, text], i) => (
          <li key={title} className="flex gap-3 rounded-2xl border border-[#dbe3ee] p-4 dark:border-white/10">
            {React.createElement(OFFER_ICONS[i], { size: 24, className: 'shrink-0 text-[#2f6fd0]', 'aria-hidden': true })}
            <div><strong className="block">{title}</strong><span className="text-sm opacity-80">{text}</span></div>
          </li>
        ))}
      </ul>

      <h2 className="mb-4 text-xl font-bold">{t.whyTitle}</h2>
      <ul className="mb-10 grid gap-4 sm:grid-cols-3">
        {t.why.map(([title, text], i) => (
          <li key={title} className="rounded-2xl border border-[#dbe3ee] p-4 dark:border-white/10">
            {React.createElement(WHY_ICONS[i], { size: 22, className: 'mb-2 text-[#2f6fd0]', 'aria-hidden': true })}
            <strong className="block">{title}</strong><span className="text-sm opacity-80">{text}</span>
          </li>
        ))}
      </ul>

      <h2 className="mb-4 text-xl font-bold">{t.visitTitle}</h2>
      <div className="mb-10 rounded-2xl border border-[#dbe3ee] p-5 dark:border-white/10">
        <p className="mb-3 flex items-start gap-2" dir="ltr"><MapPin size={20} className="mt-0.5 shrink-0 text-[#2f6fd0]" aria-hidden="true" />{ADDRESS}</p>
        <p className="mb-4 flex flex-wrap gap-x-6 gap-y-1 text-sm">
          <a href={toTelUrl(phone)} dir="ltr" className="underline">{formatPhone(phone)}</a>
          {email ? <a href={`mailto:${email}`} className="underline">{email}</a> : null}
        </p>
        <div className="flex flex-wrap gap-3">
          <a href={MAP_URL} target="_blank" rel="noreferrer" className="rounded-full bg-[#0f2a4d] px-5 py-2.5 text-sm font-semibold text-white">{t.map}</a>
          <a href={toWhatsAppUrl()} target="_blank" rel="noreferrer" className="rounded-full bg-[#15803d] px-5 py-2.5 text-sm font-semibold text-white">{t.whatsapp}</a>
          <Link to="/contact" className="rounded-full border border-[#cfdcec] px-5 py-2.5 text-sm font-semibold">{t.contact}</Link>
        </div>
      </div>

      <StorePolicies />
    </section>
  );
}
