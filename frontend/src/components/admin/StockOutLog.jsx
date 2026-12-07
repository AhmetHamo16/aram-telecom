import React, { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { cashierService } from '../../services/cashierService';
import { STOCK_TEXT } from './stockOutText';

export default function StockOutLog({ language = 'ar', isCashier = false, reloadKey = 0 }) {
  const t = STOCK_TEXT[language] || STOCK_TEXT.en;
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await cashierService.getStockOuts(isCashier ? 100 : 500);
      setRows(res.data || []);
    } catch {
      toast.error('—');
    } finally {
      setLoading(false);
    }
  }, [isCashier]);

  useEffect(() => { load(); }, [load, reloadKey]);

  const when = (d) => new Date(d).toLocaleString(language === 'ar' ? 'ar-SY' : language === 'tr' ? 'tr-TR' : 'en-GB', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Europe/Istanbul' });

  return (
    <section className="rounded-[1.5rem] border border-[#d8e3f0] bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-[#0f1f38]">{t.title}</h2>
        <div className="flex gap-2">
          <button type="button" onClick={load} className="rounded-full border border-[#cad8ea] px-4 py-2 text-sm font-semibold text-[#0f1f38] hover:bg-[#f3f7fc]">{t.refresh}</button>
          <button type="button" onClick={() => cashierService.download('stock-outs').catch(() => toast.error('—'))} className="rounded-full bg-[#1f7a4d] px-4 py-2 text-sm font-semibold text-white hover:bg-[#186a42]">{t.excel}</button>
        </div>
      </div>
      {isCashier && <p className="mt-2 text-xs text-[#52637d]">{t.cashierHint}</p>}
      <div className="mt-4 overflow-x-auto">
        {loading ? <p className="py-6 text-center text-sm text-[#52637d]">…</p> : rows.length === 0 ? (
          <p className="py-6 text-center text-sm text-[#52637d]">{t.empty}</p>
        ) : (
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-[#e3ebf5] text-start text-xs text-[#52637d]">
                {[t.when, t.product, t.qty, t.reason, t.note, t.by].map((h) => <th key={h} className="px-2 py-2 text-start font-semibold">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map((m) => (
                <tr key={m._id} className="border-b border-[#eef3f9] text-[#0f1f38]">
                  <td className="whitespace-nowrap px-2 py-2 text-[#52637d]">{when(m.createdAt)}</td>
                  <td className="px-2 py-2 font-semibold">{m.productName}{m.option && <span className="block text-xs font-normal text-[#52637d]">{m.option}</span>}</td>
                  <td className="px-2 py-2 font-bold text-[#b42318]">−{m.quantity}</td>
                  <td className="px-2 py-2">{t.reasons[m.reason] || m.reason}</td>
                  <td className="px-2 py-2 text-[#52637d]">{m.note}</td>
                  <td className="px-2 py-2 text-[#52637d]">{m.userName}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
