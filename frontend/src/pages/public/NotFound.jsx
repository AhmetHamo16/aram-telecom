import React from 'react';
import { Link } from 'react-router-dom';
import useLangStore from '../../store/useLangStore';

const COPY = {
  en: { subtitle: 'Page not found', msg: "The page you're looking for doesn't exist or has moved. Browse our phones, PlayStation consoles and accessories instead.", back: 'Back to the shop' },
  ar: { subtitle: 'الصفحة غير موجودة', msg: 'الصفحة التي تبحث عنها غير موجودة أو تم نقلها. يمكنك تصفح الهواتف وأجهزة البلايستيشن والإكسسوارات من المتجر.', back: 'العودة إلى المتجر' },
  tr: { subtitle: 'Sayfa bulunamadı', msg: 'Aradığınız sayfa mevcut değil veya taşınmış. Telefonlarımıza, PlayStation konsollarımıza ve aksesuarlarımıza göz atabilirsiniz.', back: 'Mağazaya dön' },
};

const NotFound = () => {
  const language = useLangStore((state) => state.language);
  const t = COPY[language] || COPY.en;

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center">
      <img src="/aram-logo.svg" alt="ARAM" loading="lazy" className="h-16 mb-10 object-contain opacity-60" />
      <h1 className="text-7xl md:text-9xl font-bold text-[#0f2a4d] mb-4">404</h1>
      <h2 className="text-2xl md:text-3xl font-bold text-[#0f2a4d] mb-6">{t.subtitle}</h2>
      <p className="text-gray-600 max-w-md mx-auto mb-10 leading-relaxed">{t.msg}</p>
      <Link to="/shop" className="rounded-lg bg-[#0f2a4d] text-white px-10 py-4 text-sm font-bold hover:bg-[#1d4f8f] transition-colors shadow-lg">
        {t.back}
      </Link>
    </div>
  );
};

export default NotFound;
