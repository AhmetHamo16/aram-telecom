import React from 'react';
import useLangStore from '../../store/useLangStore';
import StockOutLog from '../../components/admin/StockOutLog';
import { cashierService } from '../../services/cashierService';
import toast from 'react-hot-toast';

const TEXT = {
  ar: { intro: 'كل بضاعة أُخرجت من المخزون يدويًا (تالف، مرتجع للمورد، استعمال المحل…) مع اسم من أخرجها والسبب.', products: 'إكسل المنتجات والكميات (مع التكلفة)' },
  tr: { intro: 'Elle stoktan çıkarılan tüm ürünler (hasarlı, tedarikçiye iade, mağaza kullanımı…), kimin ve neden çıkardığıyla.', products: 'Ürün ve stok Excel (maliyetli)' },
  en: { intro: 'Every item taken out of stock by hand (damaged, returned to supplier, shop use…), with who did it and why.', products: 'Products & stock Excel (with cost)' },
};

export default function StockOuts() {
  const { language } = useLangStore();
  const t = TEXT[language] || TEXT.en;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-2xl text-sm text-[#52637d]">{t.intro}</p>
        <button type="button" onClick={() => cashierService.download('products').catch(() => toast.error('—'))} className="rounded-full bg-[#1f7a4d] px-4 py-2 text-sm font-semibold text-white hover:bg-[#186a42]">{t.products}</button>
      </div>
      <StockOutLog language={language} />
    </div>
  );
}
