// Builds the 80mm printed receipt for a cashier sale.
import { escapeHtml } from '../../../utils/escapeHtml';

export function receiptHtml(order, { ui, formatPrice, customerName }) {
  const lines = (order.items || []).map((item) => `
      <tr><td style="padding:8px 0;border-bottom:1px dashed #c9d6e6;">${escapeHtml(item.name)}</td><td style="padding:8px 0;border-bottom:1px dashed #c9d6e6;text-align:center;">${item.quantity}</td><td style="padding:8px 0;border-bottom:1px dashed #c9d6e6;text-align:right;">${formatPrice(item.price)}</td></tr>
    `).join('');
  const invoice = escapeHtml(order.invoiceNumber || String(order._id || '').slice(-8));
  const customer = escapeHtml(order.shippingAddress?.fullName || customerName || '-');
  return `
      <html><head><title>${ui.saleReceipt}</title><style>@page{size:80mm auto;margin:6mm}body{font-family:Arial,sans-serif;color:#0f1f38;width:72mm;margin:0 auto;padding:0}h1{font-size:20px;margin:0 0 4px;text-align:center;letter-spacing:0.25em}.muted{color:#52637d;font-size:11px;text-align:center}.panel{border-top:1px dashed #c9d6e6;padding:12px 0;margin-top:12px}table{width:100%;border-collapse:collapse;margin-top:8px;font-size:12px}.total{font-size:18px;font-weight:700;margin-top:14px;text-align:right}.meta{font-size:12px;line-height:1.8}.footer{margin-top:14px;padding-top:10px;border-top:1px dashed #c9d6e6}</style></head><body><h1>ARAM</h1><div class="muted">TELECOM · Bursa</div><div class="muted">${ui.saleReceipt}</div><div class="panel meta"><div><strong>${ui.invoice}:</strong> ${invoice}</div><div><strong>${ui.customer}:</strong> ${customer}</div><div><strong>${ui.paymentMethod}:</strong> ${escapeHtml(order.paymentMethod)}</div><div><strong>${ui.printedOn}:</strong> ${new Date().toLocaleString()}</div></div><div class="panel"><table><thead><tr><th style="text-align:left;padding-bottom:8px;">${ui.productLibrary}</th><th style="text-align:center;padding-bottom:8px;">${ui.qty}</th><th style="text-align:right;padding-bottom:8px;">${ui.total}</th></tr></thead><tbody>${lines}</tbody></table><div class="total">${ui.total}: ${formatPrice(order.total)}</div></div><div class="footer"><p class="muted">${ui.thankYou}</p></div></body></html>
    `;
}
