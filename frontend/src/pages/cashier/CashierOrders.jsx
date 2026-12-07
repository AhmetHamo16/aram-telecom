import React, { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import useLangStore from '../../store/useLangStore';
import { orderService } from '../../services/orderService';
import { cashierService, tl } from '../../services/cashierService';
import { printInvoice } from '../../utils/printInvoice';
import { apiErrorMessage } from '../../utils/apiErrors';

const TEXT = {
  ar: {
    title: 'طلبات المتجر', subtitle: 'الطلبات الواردة من الموقع. جهّزها وحدّث حالتها من هنا.', open: 'الطلبات المفتوحة', all: 'كل الطلبات', refresh: 'تحديث', empty: 'لا توجد طلبات حاليًا.',
    print: 'طباعة الفاتورة', confirm: 'تأكيد وتجهيز', ship: 'خرج للتوصيل', deliver: 'تم التسليم', cancel: 'إلغاء الطلب', cancelAsk: 'هل تريد إلغاء هذا الطلب؟ ستعود البضاعة إلى المخزون.',
    items: 'قطعة', updated: 'تم تحديث حالة الطلب', failed: 'تعذّر تحديث الطلب. حاول مرة أخرى.', popup: 'اسمح بالنوافذ المنبثقة لتطبع',
    status: { pending_payment: 'بانتظار الدفع', pending: 'جديد', confirmed: 'قيد التجهيز', processing: 'قيد التجهيز', out_for_delivery: 'في الطريق', shipped: 'خرج للتوصيل', delivered: 'تم التسليم', cancelled: 'ملغى', returned: 'مرتجع' },
    pay: { iban: 'تحويل بنكي', cod: 'دفع عند الاستلام', cash: 'كاش', card: 'بطاقة', mixed: 'كاش + بطاقة' },
    paid: 'مدفوع', unpaid: 'غير مدفوع',
  },
  tr: {
    title: 'Online siparişler', subtitle: 'Siteden gelen siparişler. Buradan hazırlayıp durumunu güncelleyin.', open: 'Açık siparişler', all: 'Tüm siparişler', refresh: 'Yenile', empty: 'Şu an sipariş yok.',
    print: 'Fatura yazdır', confirm: 'Onayla ve hazırla', ship: 'Kargoya / kuryeye verildi', deliver: 'Teslim edildi', cancel: 'Siparişi iptal et', cancelAsk: 'Bu sipariş iptal edilsin mi? Ürünler stoğa geri döner.',
    items: 'ürün', updated: 'Sipariş durumu güncellendi', failed: 'Sipariş güncellenemedi. Tekrar deneyin.', popup: 'Yazdırmak için açılır pencerelere izin verin',
    status: { pending_payment: 'Ödeme bekleniyor', pending: 'Yeni', confirmed: 'Hazırlanıyor', processing: 'Hazırlanıyor', out_for_delivery: 'Yolda', shipped: 'Gönderildi', delivered: 'Teslim edildi', cancelled: 'İptal', returned: 'İade' },
    pay: { iban: 'Havale / EFT', cod: 'Kapıda ödeme', cash: 'Nakit', card: 'Kart', mixed: 'Nakit + kart' },
    paid: 'Ödendi', unpaid: 'Ödenmedi',
  },
  en: {
    title: 'Online orders', subtitle: 'Orders from the website. Prepare them and update their status here.', open: 'Open orders', all: 'All orders', refresh: 'Refresh', empty: 'No orders right now.',
    print: 'Print invoice', confirm: 'Confirm & prepare', ship: 'Out for delivery', deliver: 'Delivered', cancel: 'Cancel order', cancelAsk: 'Cancel this order? The items go back into stock.',
    items: 'items', updated: 'Order status updated', failed: 'Could not update the order. Try again.', popup: 'Allow pop-ups to print',
    status: { pending_payment: 'Awaiting payment', pending: 'New', confirmed: 'Preparing', processing: 'Preparing', out_for_delivery: 'On the way', shipped: 'Out for delivery', delivered: 'Delivered', cancelled: 'Cancelled', returned: 'Returned' },
    pay: { iban: 'Bank transfer', cod: 'Cash on delivery', cash: 'Cash', card: 'Card', mixed: 'Cash + card' },
    paid: 'Paid', unpaid: 'Unpaid',
  },
};

const BADGE = {
  pending: 'bg-[#fff1d6] text-[#8a5300]', pending_payment: 'bg-[#fff1d6] text-[#8a5300]', confirmed: 'bg-[#e4f0ff] text-[#2456a6]', processing: 'bg-[#e4f0ff] text-[#2456a6]',
  shipped: 'bg-[#efe7ff] text-[#5b3fb0]', out_for_delivery: 'bg-[#efe7ff] text-[#5b3fb0]', delivered: 'bg-[#e2f5ea] text-[#17683f]', cancelled: 'bg-[#fdecea] text-[#b42318]', returned: 'bg-[#fdecea] text-[#b42318]',
};

// The next steps the backend allows for each status (see services/orderService transition map).
const NEXT = {
  pending: ['confirmed', 'cancelled'], pending_payment: ['confirmed', 'cancelled'],
  confirmed: ['shipped', 'cancelled'], processing: ['shipped', 'cancelled'],
  shipped: ['delivered'], out_for_delivery: ['delivered'],
};

export default function CashierOrders() {
  const { language } = useLangStore();
  const t = TEXT[language] || TEXT.ar;
  const [scope, setScope] = useState('open');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState('');

  const load = useCallback(async () => {
    try {
      const res = await cashierService.getOrders(scope);
      setOrders(res.data || []);
    } catch (error) {
      toast.error(apiErrorMessage(error, language, t.failed));
    } finally {
      setLoading(false);
    }
  }, [scope, language, t.failed]);

  useEffect(() => {
    setLoading(true);
    load();
    const timer = setInterval(load, 30000);
    return () => clearInterval(timer);
  }, [load]);

  const move = async (order, status) => {
    if (status === 'cancelled' && !window.confirm(t.cancelAsk)) return;
    setBusy(order._id + status);
    try {
      await orderService.updateOrderStatus(order._id, status);
      toast.success(t.updated);
      await load();
    } catch (error) {
      toast.error(apiErrorMessage(error, language, t.failed));
    } finally {
      setBusy('');
    }
  };

  const label = { confirmed: t.confirm, shipped: t.ship, delivered: t.deliver, cancelled: t.cancel };
  const when = (d) => new Date(d).toLocaleString(language === 'tr' ? 'tr-TR' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Istanbul' });

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0f1f38]">{t.title}</h1>
          <p className="mt-1 text-sm text-[#52637d]">{t.subtitle}</p>
        </div>
        <div className="flex gap-2">
          {['open', 'all'].map((key) => (
            <button key={key} type="button" onClick={() => setScope(key)} className={`rounded-full px-4 py-2 text-sm font-semibold ${scope === key ? 'bg-[#5aa2ff] text-[#0f1f38]' : 'border border-[#d8e3f0] bg-white text-[#3d4f69]'}`}>{t[key]}</button>
          ))}
          <button type="button" onClick={load} className="rounded-full border border-[#cad8ea] bg-white px-4 py-2 text-sm font-semibold text-[#0f1f38]">{t.refresh}</button>
        </div>
      </header>

      {loading ? <p className="py-10 text-center text-sm text-[#52637d]">…</p> : orders.length === 0 ? (
        <p className="rounded-[1.5rem] border border-[#d8e3f0] bg-white py-12 text-center text-sm text-[#52637d]">{t.empty}</p>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {orders.map((o) => {
            const a = o.shippingAddress || {};
            const count = (o.items || []).reduce((n, i) => n + i.quantity, 0);
            return (
              <article key={o._id} className="rounded-[1.5rem] border border-[#d8e3f0] bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-base font-bold text-[#0f1f38]">#{String(o._id).slice(-6).toUpperCase()} · {a.fullName || '—'}</p>
                    <p className="text-xs text-[#52637d]">{when(o.createdAt)}</p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${BADGE[o.status] || 'bg-[#eef3f9] text-[#3d4f69]'}`}>{t.status[o.status] || o.status}</span>
                </div>
                <div className="mt-3 grid gap-1 text-sm text-[#3d4f69]">
                  {a.phone && <a href={`tel:${a.phone}`} dir="ltr" className="justify-self-start font-semibold text-[#2456a6]">{a.phone}</a>}
                  <p>{[a.street, a.city].filter((v) => v && v !== '-').join('، ')}</p>
                  {o.notes && <p className="rounded-lg bg-[#f6f8fb] px-2 py-1 text-xs">{o.notes}</p>}
                </div>
                <ul className="mt-3 divide-y divide-[#eef3f9] rounded-xl border border-[#eef3f9] text-sm">
                  {(o.items || []).map((item, i) => (
                    <li key={i} className="flex justify-between gap-3 px-3 py-2 text-[#0f1f38]">
                      <span>{item.quantity} × {item.name}{(item.color || (item.size && item.size !== 'Standard')) && <span className="text-xs text-[#52637d]"> · {[item.color, item.size !== 'Standard' ? item.size : ''].filter(Boolean).join(' · ')}</span>}</span>
                      <span className="whitespace-nowrap font-semibold">{tl(item.price * item.quantity)}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="text-[#52637d]">{count} {t.items} · {t.pay[o.payment?.method] || o.payment?.method} · <b className={o.payment?.status === 'paid' ? 'text-[#17683f]' : 'text-[#b45309]'}>{o.payment?.status === 'paid' ? t.paid : t.unpaid}</b></span>
                  <span className="text-lg font-bold text-[#0f1f38]">{tl(o.total)}</span>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {(NEXT[o.status] || []).map((status) => (
                    <button key={status} type="button" disabled={Boolean(busy)} onClick={() => move(o, status)}
                      className={`rounded-full px-4 py-2 text-sm font-semibold disabled:opacity-50 ${status === 'cancelled' ? 'border border-[#f1c7c2] text-[#b42318] hover:bg-[#fdf0ee]' : 'bg-[#0f2a4d] text-white hover:bg-[#163a68]'}`}>
                      {busy === o._id + status ? '…' : label[status]}
                    </button>
                  ))}
                  <button type="button" onClick={() => { if (!printInvoice(o, language)) toast.error(t.popup); }} className="rounded-full border border-[#cad8ea] px-4 py-2 text-sm font-semibold text-[#2456a6] hover:bg-[#eef4fd]">{t.print}</button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
