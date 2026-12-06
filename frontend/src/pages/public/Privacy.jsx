import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import useLangStore from '../../store/useLangStore';
import { STORE_EMAIL, STORE_PHONE, formatPhone, toTelUrl, toWhatsAppUrl, STORE_WHATSAPP_NUMBER } from '../../utils/whatsapp';

// Privacy policy / KVKK information notice. Describes only what this site actually does.
const UPDATED = { tr: '7 Aralık 2026', ar: '7 ديسمبر 2026', en: '7 December 2026' };
const ADDRESS = 'Çırpan Mah. San Sk. No: 23/A, 16050 Osmangazi / Bursa';

const CONTENT = {
  tr: {
    title: 'Gizlilik Politikası ve KVKK Aydınlatma Metni',
    intro: 'ARAM Telecom olarak kişisel verilerinizi 6698 sayılı Kişisel Verilerin Korunması Kanunu’na (KVKK) uygun şekilde işliyoruz. Bu metin, sitemizi kullandığınızda ve sipariş verdiğinizde hangi bilgileri neden aldığımızı anlatır.',
    sections: [
      ['Veri sorumlusu', `ARAM Telecom, ${ADDRESS}.`],
      ['Hangi bilgileri alıyoruz', [
        'Sipariş verirken: ad soyad, telefon, e-posta, teslimat adresi ve sipariş notunuz.',
        'Sipariş bilgileri: aldığınız ürünler, tutar, ödeme yöntemi (kapıda ödeme vb.) ve sipariş durumu. Kart bilgilerinizi sitemizde almıyor ve saklamıyoruz.',
        'Mağazada kasa satışında: isterseniz adınız ve telefonunuz (fatura/garanti takibi için).',
        'Bize WhatsApp, telefon veya e-posta ile yazdığınızda: paylaştığınız mesaj ve iletişim bilgileri.',
      ]],
      ['Neden kullanıyoruz', [
        'Siparişinizi hazırlamak, teslim etmek ve sizi sipariş durumu hakkında bilgilendirmek.',
        'Garanti, iade ve değişim taleplerinizi takip etmek.',
        'Fatura ve muhasebe gibi yasal yükümlülüklerimizi yerine getirmek.',
        'Sorularınıza cevap vermek.',
      ]],
      ['Hukuki sebep', 'Verileriniz KVKK madde 5/2 kapsamında; sözleşmenin kurulması ve ifası (siparişiniz), hukuki yükümlülüklerimiz (fatura, vergi) ve meşru menfaatimiz (müşteri hizmeti, güvenlik) sebeplerine dayanılarak işlenir.'],
      ['Kimlerle paylaşıyoruz', [
        'Siparişinizi size ulaştıran kargo/kurye firması (ad, telefon, adres).',
        'Siteyi çalıştırmak için kullandığımız barındırma ve veritabanı hizmetleri ile sipariş e-postalarını gönderen e-posta hizmeti. Bu hizmetler yurt dışında bulunabilir; verileriniz yalnızca bu hizmeti sağlamak için kullanılır.',
        'Kanunen zorunlu olduğunda yetkili kamu kurumları.',
        'Verilerinizi satmıyor ve reklam amacıyla kimseyle paylaşmıyoruz.',
      ]],
      ['Çerezler ve tarayıcı kaydı', [
        'Giriş yapan personel için oturum çerezi kullanılır.',
        'Sepetiniz, dil ve tema (açık/koyu) tercihiniz ile son baktığınız ürünler tarayıcınızda saklanır.',
        'Ziyaretçi sayısını görmek için tarayıcınızda rastgele bir ziyaretçi numarası tutulur; bu numara kimliğinizi göstermez.',
        'Reklam veya takip çerezi kullanmıyoruz. Yazı tipleri Google Fonts üzerinden yüklenir.',
      ]],
      ['Ne kadar süre saklıyoruz', 'Sipariş ve fatura kayıtlarını vergi mevzuatının gerektirdiği süre boyunca (genellikle 10 yıl) saklarız. Diğer bilgileri artık gerekmediğinde sileriz.'],
      ['Haklarınız', 'KVKK madde 11 uyarınca; verilerinizin işlenip işlenmediğini öğrenme, bilgi isteme, düzeltilmesini veya silinmesini isteme, itiraz etme ve zararınızın giderilmesini talep etme haklarına sahipsiniz. Taleplerinizi aşağıdaki iletişim bilgilerinden bize iletebilirsiniz; en geç 30 gün içinde cevap veririz.'],
    ],
    contact: 'İletişim',
    updated: 'Son güncelleme',
  },
  ar: {
    title: "سياسة الخصوصية",
    intro: "تعالج ARAM Telecom بياناتك الشخصية وفقاً لقانون حماية البيانات الشخصية التركي رقم 6698 (KVKK). توضّح هذه الصفحة المعلومات التي نجمعها عند استخدامك للموقع أو عند الطلب، وسبب جمعها.",
    sections: [
      ["المسؤول عن البيانات", `ARAM Telecom، ${ADDRESS}.`],
      ["المعلومات التي نجمعها", [
        "عند الطلب: الاسم، رقم الهاتف، البريد الإلكتروني، عنوان التوصيل، وملاحظتك على الطلب.",
        "معلومات الطلب: المنتجات، المبلغ، طريقة الدفع (مثل الدفع عند الاستلام) وحالة الطلب. لا نجمع معلومات بطاقتك البنكية ولا نحفظها على الموقع.",
        "عند الشراء من المحل: اسمك ورقم هاتفك إن رغبت، لمتابعة الفاتورة والضمان.",
        "عند مراسلتنا عبر واتساب أو الهاتف أو البريد الإلكتروني: رسالتك ومعلومات التواصل التي ترسلها.",
      ]],
      ["لماذا نستخدمها", [
        "لتجهيز طلبك وتوصيله وإبلاغك بحالته.",
        "لمتابعة طلبات الضمان والإرجاع والاستبدال.",
        "للوفاء بالالتزامات القانونية مثل الفواتير والمحاسبة.",
        "للرد على استفساراتك.",
      ]],
      ["الأساس القانوني", "نعالج بياناتك استناداً إلى المادة 5/2 من قانون KVKK: لتنفيذ العقد (طلبك)، وللوفاء بالتزاماتنا القانونية (الفواتير والضرائب)، ولمصلحتنا المشروعة (خدمة العملاء والأمان)."],
      ["مع من نشارك بياناتك", [
        "شركة الشحن أو المندوب الذي يوصل طلبك (الاسم، الهاتف، العنوان).",
        "خدمات الاستضافة وقاعدة البيانات التي يعمل عليها الموقع، وخدمة البريد التي ترسل رسائل الطلبات. قد تكون هذه الخدمات خارج تركيا، ولا تُستخدم بياناتك إلا لتقديم الخدمة.",
        "الجهات الرسمية عندما يفرض القانون ذلك.",
        "لا نبيع بياناتك ولا نشاركها مع أي جهة لأغراض إعلانية.",
      ]],
      ["ملفات تعريف الارتباط والتخزين في المتصفح", [
        "يُستخدم ملف تعريف ارتباط للجلسة عند دخول الموظفين فقط.",
        "تُحفظ السلة واللغة والوضع (فاتح/داكن) وآخر المنتجات التي شاهدتها في متصفحك.",
        "يُحفظ رقم زائر عشوائي في متصفحك لمعرفة عدد الزوار، ولا يدل على هويتك.",
        "لا نستخدم ملفات تعريف ارتباط إعلانية أو للتتبّع. تُحمَّل الخطوط من Google Fonts.",
      ]],
      ["مدة الاحتفاظ بالبيانات", "نحتفظ بسجلات الطلبات والفواتير للمدة التي يفرضها قانون الضرائب (عادةً 10 سنوات)، ونحذف المعلومات الأخرى عندما لا نعود بحاجة إليها."],
      ["حقوقك", "وفقاً للمادة 11 من قانون KVKK يحق لك معرفة ما إذا كنا نعالج بياناتك، وطلب معلومات عنها، وطلب تصحيحها أو حذفها، والاعتراض، والمطالبة بالتعويض عن أي ضرر. أرسل طلبك عبر معلومات التواصل أدناه، وسنرد خلال 30 يوماً كحد أقصى."],
    ],
    contact: "التواصل",
    updated: "آخر تحديث",
  },
  en: {
    title: 'Privacy Policy',
    intro: 'ARAM Telecom processes your personal data in line with Turkish Personal Data Protection Law No. 6698 (KVKK). This page explains what we collect when you use our website or place an order, and why.',
    sections: [
      ['Data controller', `ARAM Telecom, ${ADDRESS}.`],
      ['What we collect', [
        'When you order: name, phone, email, delivery address and your order note.',
        'Order details: products, amount, payment method (e.g. cash on delivery) and order status. We do not collect or store your card details on this website.',
        'For in-store sales: your name and phone if you choose to give them, for the invoice and warranty.',
        'When you contact us by WhatsApp, phone or email: your message and contact details.',
      ]],
      ['Why we use it', [
        'To prepare and deliver your order and keep you updated on it.',
        'To handle warranty, return and exchange requests.',
        'To meet legal obligations such as invoicing and accounting.',
        'To answer your questions.',
      ]],
      ['Legal basis', 'Under KVKK Article 5/2: performance of a contract (your order), our legal obligations (invoices, tax) and our legitimate interests (customer service, security).'],
      ['Who we share it with', [
        'The courier who delivers your order (name, phone, address).',
        'The hosting and database services that run this website and the email service that sends order emails. These may be located outside Turkey and use your data only to provide that service.',
        'Public authorities when the law requires it.',
        'We do not sell your data or share it with anyone for advertising.',
      ]],
      ['Cookies and browser storage', [
        'A session cookie is used only when staff log in.',
        'Your cart, language, light/dark theme and recently viewed products are stored in your browser.',
        'A random visitor number is kept in your browser to count visitors; it does not identify you.',
        'We do not use advertising or tracking cookies. Fonts are loaded from Google Fonts.',
      ]],
      ['How long we keep it', 'Order and invoice records are kept for as long as tax law requires (usually 10 years). Other information is deleted when it is no longer needed.'],
      ['Your rights', 'Under KVKK Article 11 you can ask whether we process your data, request information, ask us to correct or delete it, object, and claim compensation for any damage. Send your request using the contact details below; we reply within 30 days at the latest.'],
    ],
    contact: 'Contact',
    updated: 'Last updated',
  },
};

const Privacy = () => {
  const { language } = useLangStore();
  const lang = CONTENT[language] ? language : 'tr';
  const c = CONTENT[lang];

  useEffect(() => {
    document.title = `${c.title} | ARAM Telecom`;
  }, [c.title]);

  return (
    <article className="mx-auto max-w-3xl px-5 py-12 text-[var(--text-primary)]">
      <h1 className="text-3xl font-bold leading-tight md:text-4xl">{c.title}</h1>
      <p className="mt-2 text-sm text-[var(--text-secondary)]">{c.updated}: {UPDATED[lang]}</p>
      <p className="mt-6 leading-8 text-[var(--text-secondary)]">{c.intro}</p>

      {c.sections.map(([heading, body]) => (
        <section key={heading} className="mt-8">
          <h2 className="text-xl font-bold">{heading}</h2>
          {Array.isArray(body) ? (
            <ul className="mt-3 list-disc space-y-2 ps-5 leading-7 text-[var(--text-secondary)]">
              {body.map((line) => <li key={line}>{line}</li>)}
            </ul>
          ) : (
            <p className="mt-3 leading-7 text-[var(--text-secondary)]">{body}</p>
          )}
        </section>
      ))}

      <section className="mt-8 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5">
        <h2 className="text-xl font-bold">{c.contact}</h2>
        <ul className="mt-3 space-y-1.5 leading-7 text-[var(--text-secondary)]">
          <li>ARAM Telecom — {ADDRESS}</li>
          <li><a className="underline underline-offset-4" href={`mailto:${STORE_EMAIL}`}>{STORE_EMAIL}</a></li>
          <li dir="ltr" className="text-start"><a className="underline underline-offset-4" href={toTelUrl(STORE_PHONE)}>{formatPhone(STORE_PHONE)}</a> · <a className="underline underline-offset-4" href={toWhatsAppUrl(STORE_WHATSAPP_NUMBER)} target="_blank" rel="noreferrer">WhatsApp</a></li>
        </ul>
      </section>

      <p className="mt-8 text-sm"><Link to="/" className="underline underline-offset-4">ARAM Telecom</Link></p>
    </article>
  );
};

export default Privacy;
