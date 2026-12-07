import { escapeHtml } from './escapeHtml';

const TEXT = {
  ar: { title: 'فاتورة', invoice: 'رقم الفاتورة', date: 'التاريخ', customer: 'الزبون', phone: 'الهاتف', address: 'العنوان', item: 'المنتج', qty: 'الكمية', total: 'المجموع', subtotal: 'المجموع الفرعي', discount: 'الخصم', shipping: 'الشحن', payment: 'الدفع', thanks: 'شكرًا لتسوقك من ARAM Telecom', online: 'طلب من المتجر', shop: 'بيع في المحل' },
  tr: { title: 'Fatura', invoice: 'Fatura no', date: 'Tarih', customer: 'Müşteri', phone: 'Telefon', address: 'Adres', item: 'Ürün', qty: 'Adet', total: 'Toplam', subtotal: 'Ara toplam', discount: 'İndirim', shipping: 'Kargo', payment: 'Ödeme', thanks: 'ARAM Telecom\'u tercih ettiğiniz için teşekkürler', online: 'Online sipariş', shop: 'Mağaza satışı' },
  en: { title: 'Invoice', invoice: 'Invoice no', date: 'Date', customer: 'Customer', phone: 'Phone', address: 'Address', item: 'Item', qty: 'Qty', total: 'Total', subtotal: 'Subtotal', discount: 'Discount', shipping: 'Shipping', payment: 'Payment', thanks: 'Thank you for shopping at ARAM Telecom', online: 'Online order', shop: 'Shop sale' },
};
const PAYMENT = {
  ar: { cash: 'كاش', card: 'بطاقة', mixed: 'كاش + بطاقة', iban: 'تحويل بنكي', cod: 'الدفع عند الاستلام' },
  tr: { cash: 'Nakit', card: 'Kart', mixed: 'Nakit + kart', iban: 'Havale / EFT', cod: 'Kapıda ödeme' },
  en: { cash: 'Cash', card: 'Card', mixed: 'Cash + card', iban: 'Bank transfer', cod: 'Cash on delivery' },
};

const money = (value) => new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 2 }).format(Number(value || 0));

// 80 mm receipt for a shop sale or an online order. Returns false when the print window is blocked.
export function printInvoice(order, language = 'ar') {
  const t = TEXT[language] || TEXT.ar;
  const win = window.open('', '_blank', 'width=420,height=720');
  if (!win) return false;
  const dir = language === 'ar' ? 'rtl' : 'ltr';
  const a = order.shippingAddress || {};
  const isShop = order.salesChannel === 'pos';
  const address = isShop ? '' : [a.street, a.city, a.state].filter((v) => v && v !== '-').join('، ');
  const lines = (order.items || []).map((item) => `
    <tr><td>${escapeHtml(item.name)}${[item.color, item.size && item.size !== 'Standard' ? item.size : ''].filter(Boolean).length ? `<div class="opt">${escapeHtml([item.color, item.size !== 'Standard' ? item.size : ''].filter(Boolean).join(' · '))}</div>` : ''}</td>
    <td class="c">${item.quantity}</td><td class="e">${money(item.price * item.quantity)}</td></tr>`).join('');
  const row = (label, value) => `<div class="row"><span>${label}</span><span>${value}</span></div>`;

  win.document.write(`<!doctype html><html dir="${dir}"><head><meta charset="utf-8"><title>${t.title}</title><style>
    @page { size: 80mm auto; margin: 4mm; }
    body { font-family: Arial, Tahoma, sans-serif; color: #000; width: 72mm; margin: 0 auto; font-size: 12px; }
    h1 { margin: 0; text-align: center; font-size: 22px; letter-spacing: .25em; }
    .sub { text-align: center; font-size: 11px; color: #333; margin-top: 2px; }
    .box { border-top: 1px dashed #777; margin-top: 8px; padding-top: 8px; }
    .row { display: flex; justify-content: space-between; gap: 8px; line-height: 1.7; }
    table { width: 100%; border-collapse: collapse; }
    th { font-size: 11px; text-align: start; border-bottom: 1px solid #000; padding-bottom: 4px; }
    td { padding: 4px 0; vertical-align: top; border-bottom: 1px dotted #bbb; }
    .c { text-align: center; } .e { text-align: end; white-space: nowrap; }
    .opt { font-size: 10px; color: #444; }
    .grand { font-size: 16px; font-weight: 700; }
    .thanks { text-align: center; margin-top: 10px; font-size: 11px; }
  </style></head><body>
    <h1>ARAM</h1><div class="sub">TELECOM · Bursa</div><div class="sub">${isShop ? t.shop : t.online}</div>
    <div class="box">
      ${row(t.invoice, escapeHtml(order.invoiceNumber || String(order._id || '').slice(-8).toUpperCase()))}
      ${row(t.date, new Date(order.createdAt || Date.now()).toLocaleString('tr-TR', { timeZone: 'Europe/Istanbul' }))}
      ${a.fullName ? row(t.customer, escapeHtml(a.fullName)) : ''}
      ${a.phone ? row(t.phone, `<span dir="ltr">${escapeHtml(a.phone)}</span>`) : ''}
      ${address ? row(t.address, escapeHtml(address)) : ''}
    </div>
    <div class="box"><table><thead><tr><th>${t.item}</th><th class="c">${t.qty}</th><th class="e">${t.total}</th></tr></thead><tbody>${lines}</tbody></table></div>
    <div class="box">
      ${row(t.subtotal, money(order.subtotal))}
      ${order.discountAmount ? row(t.discount, `−${money(order.discountAmount)}`) : ''}
      ${order.shippingCost ? row(t.shipping, money(order.shippingCost)) : ''}
      <div class="row grand"><span>${t.total}</span><span>${money(order.total)}</span></div>
      ${row(t.payment, (PAYMENT[language] || PAYMENT.ar)[order.payment?.method] || escapeHtml(order.payment?.method || ''))}
    </div>
    <div class="thanks">${t.thanks}</div>
  </body></html>`);
  win.document.close();
  win.focus();
  setTimeout(() => win.print(), 250);
  return true;
}
