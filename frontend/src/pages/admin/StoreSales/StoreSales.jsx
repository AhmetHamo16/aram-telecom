import React, { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../../services/api';
import useLangStore from '../../../store/useLangStore';
import useCurrencyStore from '../../../store/useCurrencyStore';
import Loader from '../../../components/shared/Loader';

// What was sold in the shop through the cashier screen, for the owner.

const TEXT = {
  en: {
    title: 'Store Sales', subtitle: 'Everything sold in the shop through the cashier screen.',
    today: 'Today', yesterday: 'Yesterday', week: 'Last 7 days', month: 'This month',
    from: 'From', to: 'To', cashier: 'Cashier', allCashiers: 'All cashiers',
    sales: 'Total sales', invoices: 'Invoices', pieces: 'Pieces sold', cash: 'Cash', card: 'Card',
    profit: 'Est. profit', discount: 'Discounts', voided: 'Voided',
    soldProducts: 'Products sold', product: 'Product', qty: 'Qty', revenue: 'Revenue',
    byCashier: 'By cashier', byDay: 'By day', invoiceList: 'Invoices',
    time: 'Time', customer: 'Customer', payment: 'Payment', total: 'Total', items: 'Items',
    none: 'No store sales in this period.', walkIn: 'Walk-in', voidedTag: 'Voided',
    paymentNames: { cash: 'Cash', card: 'Card', mixed: 'Mixed' },
  },
  ar: {
    title: 'مبيعات المحل', subtitle: 'كل ما بِيع في المحل عبر شاشة الكاشير.',
    today: 'اليوم', yesterday: 'أمس', week: 'آخر 7 أيام', month: 'هذا الشهر',
    from: 'من', to: 'إلى', cashier: 'الكاشير', allCashiers: 'جميع الكاشيرين',
    sales: 'إجمالي المبيعات', invoices: 'الفواتير', pieces: 'القطع المباعة', cash: 'كاش', card: 'بطاقة',
    profit: 'الربح التقريبي', discount: 'الخصومات', voided: 'ملغاة',
    soldProducts: 'المنتجات المباعة', product: 'المنتج', qty: 'العدد', revenue: 'المبلغ',
    byCashier: 'حسب الكاشير', byDay: 'حسب اليوم', invoiceList: 'الفواتير',
    time: 'الوقت', customer: 'الزبون', payment: 'الدفع', total: 'المجموع', items: 'المنتجات',
    none: 'لا توجد مبيعات في المحل خلال هذه الفترة.', walkIn: 'زبون محل', voidedTag: 'ملغاة',
    paymentNames: { cash: 'كاش', card: 'بطاقة', mixed: 'مختلط' },
  },
  tr: {
    title: 'Mağaza Satışları', subtitle: 'Kasa ekranından mağazada yapılan tüm satışlar.',
    today: 'Bugün', yesterday: 'Dün', week: 'Son 7 gün', month: 'Bu ay',
    from: 'Başlangıç', to: 'Bitiş', cashier: 'Kasiyer', allCashiers: 'Tüm kasiyerler',
    sales: 'Toplam satış', invoices: 'Fiş sayısı', pieces: 'Satılan adet', cash: 'Nakit', card: 'Kart',
    profit: 'Tahmini kâr', discount: 'İndirimler', voided: 'İptal',
    soldProducts: 'Satılan ürünler', product: 'Ürün', qty: 'Adet', revenue: 'Tutar',
    byCashier: 'Kasiyere göre', byDay: 'Güne göre', invoiceList: 'Fişler',
    time: 'Saat', customer: 'Müşteri', payment: 'Ödeme', total: 'Toplam', items: 'Ürünler',
    none: 'Bu tarihlerde mağaza satışı yok.', walkIn: 'Mağaza müşterisi', voidedTag: 'İptal',
    paymentNames: { cash: 'Nakit', card: 'Kart', mixed: 'Karışık' },
  },
};

// Turkey is UTC+3 all year.
const turkeyDay = (offsetDays = 0) => new Date(Date.now() + 3 * 3600 * 1000 + offsetDays * 86400000).toISOString().slice(0, 10);

const StoreSales = () => {
  const { language } = useLangStore();
  const ui = TEXT[language] || TEXT.en;
  const formatPrice = useCurrencyStore((state) => state.formatPrice);
  const [range, setRange] = useState({ from: turkeyDay(), to: turkeyDay() });
  const [cashier, setCashier] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [openSale, setOpenSale] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ from: range.from, to: range.to });
      if (cashier) params.set('cashier', cashier);
      const response = await api.get(`/orders/pos/sales?${params}`);
      setData(response.data?.data || null);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load store sales');
    } finally {
      setLoading(false);
    }
  }, [range, cashier]);

  useEffect(() => { load(); }, [load]);

  const presets = [
    { label: ui.today, from: turkeyDay(), to: turkeyDay() },
    { label: ui.yesterday, from: turkeyDay(-1), to: turkeyDay(-1) },
    { label: ui.week, from: turkeyDay(-6), to: turkeyDay() },
    { label: ui.month, from: `${turkeyDay().slice(0, 8)}01`, to: turkeyDay() },
  ];

  const locale = language === 'ar' ? 'ar' : language === 'tr' ? 'tr-TR' : 'en-GB';
  const formatTime = (value) => new Date(value).toLocaleString(locale, { timeZone: 'Europe/Istanbul', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  const totals = data?.totals || {};
  const cards = [
    { label: ui.sales, value: formatPrice(totals.sales || 0), strong: true },
    { label: ui.invoices, value: totals.invoices || 0 },
    { label: ui.pieces, value: totals.pieces || 0 },
    { label: ui.cash, value: formatPrice(totals.cash || 0) },
    { label: ui.card, value: formatPrice(totals.card || 0) },
    { label: ui.profit, value: formatPrice(totals.profit || 0) },
    { label: ui.discount, value: formatPrice(totals.discount || 0) },
    { label: ui.voided, value: `${totals.voided || 0} · ${formatPrice(totals.voidedTotal || 0)}` },
  ];

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-2xl font-serif text-black">{ui.title}</h1>
          <p className="mt-1 text-sm text-gray-500">{ui.subtitle}</p>
        </div>
        <div className="flex flex-wrap items-end gap-2">
          {presets.map((preset) => {
            const active = preset.from === range.from && preset.to === range.to;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => setRange({ from: preset.from, to: preset.to })}
                className={`rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${active ? 'border-[#1D6FE0] bg-[#1D6FE0] text-white' : 'border-gray-300 bg-white text-gray-700 hover:border-[#1D6FE0]'}`}
              >
                {preset.label}
              </button>
            );
          })}
          <label className="text-xs text-gray-500">
            {ui.from}
            <input type="date" value={range.from} max={range.to} onChange={(e) => e.target.value && setRange((r) => ({ ...r, from: e.target.value }))} className="mt-1 block rounded border border-gray-300 bg-white px-2 py-1.5 text-sm text-black" />
          </label>
          <label className="text-xs text-gray-500">
            {ui.to}
            <input type="date" value={range.to} min={range.from} onChange={(e) => e.target.value && setRange((r) => ({ ...r, to: e.target.value }))} className="mt-1 block rounded border border-gray-300 bg-white px-2 py-1.5 text-sm text-black" />
          </label>
          <label className="text-xs text-gray-500">
            {ui.cashier}
            <select value={cashier} onChange={(e) => setCashier(e.target.value)} className="mt-1 block rounded border border-gray-300 bg-white px-2 py-1.5 text-sm text-black">
              <option value="">{ui.allCashiers}</option>
              {(data?.cashiers || []).map((c) => <option key={c._id} value={c._id}>{c.name || c.email}</option>)}
            </select>
          </label>
        </div>
      </div>

      {loading && !data ? <Loader /> : (
        <div className={loading ? 'opacity-60 transition-opacity' : ''}>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {cards.map((card) => (
              <div key={card.label} className={`rounded-lg border p-4 shadow-sm ${card.strong ? 'border-[#1D6FE0] bg-[#112748] text-white' : 'border-gray-100 bg-white'}`}>
                <p className={`text-xs uppercase tracking-wider ${card.strong ? 'text-blue-200' : 'text-gray-500'}`}>{card.label}</p>
                <p className={`mt-2 text-2xl font-semibold ${card.strong ? 'text-white' : 'text-black'}`}>{card.value}</p>
              </div>
            ))}
          </div>

          {!data?.sales?.length ? (
            <div className="mt-6 rounded-lg border border-dashed border-gray-300 bg-white py-16 text-center text-gray-500">{ui.none}</div>
          ) : (
            <>
              <div className="mt-6 grid gap-6 lg:grid-cols-3">
                <section className="rounded-lg border border-gray-100 bg-white p-5 shadow-sm lg:col-span-2">
                  <h2 className="mb-4 text-lg font-medium text-black">{ui.soldProducts}</h2>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead><tr className="border-b border-gray-200 text-start text-xs uppercase tracking-wider text-gray-500"><th className="py-2 text-start">{ui.product}</th><th className="py-2 text-center">{ui.qty}</th><th className="py-2 text-end">{ui.revenue}</th></tr></thead>
                      <tbody>
                        {data.products.map((p) => (
                          <tr key={`${p.sku}-${p.name}`} className="border-b border-gray-50">
                            <td className="py-2.5"><p className="font-medium text-black">{p.name}</p>{p.sku ? <p className="text-xs text-gray-400">{p.sku}</p> : null}</td>
                            <td className="py-2.5 text-center font-semibold text-black">{p.quantity}</td>
                            <td className="py-2.5 text-end text-black">{formatPrice(p.revenue)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>

                <div className="space-y-6">
                  <section className="rounded-lg border border-gray-100 bg-white p-5 shadow-sm">
                    <h2 className="mb-4 text-lg font-medium text-black">{ui.byCashier}</h2>
                    <div className="space-y-2">
                      {data.byCashier.map((c) => (
                        <div key={c._id || c.name} className="flex items-center justify-between rounded border border-gray-100 px-3 py-2 text-sm">
                          <div><p className="font-medium text-black">{c.name}</p><p className="text-xs text-gray-400">{c.invoices} {ui.invoices}</p></div>
                          <span className="font-semibold text-black">{formatPrice(c.total)}</span>
                        </div>
                      ))}
                    </div>
                  </section>
                  {data.byDay.length > 1 ? (
                    <section className="rounded-lg border border-gray-100 bg-white p-5 shadow-sm">
                      <h2 className="mb-4 text-lg font-medium text-black">{ui.byDay}</h2>
                      <div className="space-y-2">
                        {data.byDay.map((d) => {
                          const max = Math.max(...data.byDay.map((x) => x.total), 1);
                          return (
                            <div key={d.date} className="text-sm">
                              <div className="flex justify-between text-gray-600"><span>{d.date}</span><span className="font-semibold text-black">{formatPrice(d.total)}</span></div>
                              <div className="mt-1 h-2 rounded-full bg-gray-100"><div className="h-2 rounded-full bg-[#1D6FE0]" style={{ width: `${(d.total / max) * 100}%` }} /></div>
                            </div>
                          );
                        })}
                      </div>
                    </section>
                  ) : null}
                </div>
              </div>

              <section className="mt-6 rounded-lg border border-gray-100 bg-white p-5 shadow-sm">
                <h2 className="mb-4 text-lg font-medium text-black">{ui.invoiceList} ({data.sales.length})</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-200 text-xs uppercase tracking-wider text-gray-500">
                        <th className="py-2 text-start">{ui.time}</th>
                        <th className="py-2 text-start">#</th>
                        <th className="py-2 text-start">{ui.cashier}</th>
                        <th className="py-2 text-start">{ui.customer}</th>
                        <th className="py-2 text-center">{ui.items}</th>
                        <th className="py-2 text-start">{ui.payment}</th>
                        <th className="py-2 text-end">{ui.total}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.sales.map((sale) => {
                        const isOpen = openSale === sale._id;
                        const pieces = sale.items.reduce((sum, item) => sum + item.quantity, 0);
                        return (
                          <React.Fragment key={sale._id}>
                            <tr onClick={() => setOpenSale(isOpen ? null : sale._id)} className={`cursor-pointer border-b border-gray-50 hover:bg-blue-50/50 ${sale.voided ? 'text-gray-400 line-through' : 'text-black'}`}>
                              <td className="py-2.5 whitespace-nowrap">{formatTime(sale.createdAt)}</td>
                              <td className="py-2.5 whitespace-nowrap text-xs">{sale.invoiceNumber || String(sale._id).slice(-8)}</td>
                              <td className="py-2.5">{sale.cashier?.name || '-'}</td>
                              <td className="py-2.5">{sale.customerName || ui.walkIn}</td>
                              <td className="py-2.5 text-center">{pieces} {isOpen ? '▲' : '▼'}</td>
                              <td className="py-2.5">{ui.paymentNames[sale.paymentMethod] || sale.paymentMethod}{sale.voided ? <span className="ms-2 rounded bg-red-50 px-2 py-0.5 text-xs text-red-600 no-underline">{ui.voidedTag}</span> : null}</td>
                              <td className="py-2.5 text-end font-semibold">{formatPrice(sale.total)}</td>
                            </tr>
                            {isOpen ? (
                              <tr className="bg-gray-50">
                                <td colSpan={7} className="px-4 py-3">
                                  {sale.items.map((item, index) => (
                                    <div key={index} className="flex justify-between py-1 text-sm text-gray-700">
                                      <span>{item.quantity} × {item.name}{item.color || item.size ? ` (${[item.color, item.size].filter(Boolean).join(' · ')})` : ''}</span>
                                      <span>{formatPrice(item.price * item.quantity)}</span>
                                    </div>
                                  ))}
                                  {sale.discountAmount > 0 ? <div className="flex justify-between py-1 text-sm text-red-600"><span>{ui.discount}</span><span>−{formatPrice(sale.discountAmount)}</span></div> : null}
                                </td>
                              </tr>
                            ) : null}
                          </React.Fragment>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default StoreSales;
