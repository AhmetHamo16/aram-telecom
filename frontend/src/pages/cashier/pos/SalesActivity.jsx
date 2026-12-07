// Today's sales log, last sale, recent sales (with void), best sellers, low stock and the month's numbers.
export default function SalesActivity({ ui, formatPrice, summary, paymentBadge, lastOrder, printReceipt, voidSale, getStockTone, getLocalizedValue, monthSales, monthInvoices, monthlyAverageTicket }) {
  return (
    <>
      <section className="rounded-[2rem] border border-[#dbe3ee] bg-white p-5 shadow-[0_20px_60px_rgba(15,42,77,0.08)]">
        <h3 className="text-xs uppercase tracking-[0.3em] text-[#235397]">{ui.salesLogToday}</h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-[1.25rem] border border-emerald-100 bg-emerald-50 px-4 py-4">
            <p className="text-xs uppercase tracking-[0.2em] text-emerald-700">{ui.cashSales}</p>
            <p className="mt-2 text-xl font-semibold text-emerald-900">{formatPrice(summary.today?.cashSales || 0)}</p>
          </div>
          <div className="rounded-[1.25rem] border border-sky-200 bg-sky-50 px-4 py-4 shadow-sm">
            <p className="text-xs uppercase tracking-[0.2em] text-sky-700">{ui.cardSales}</p>
            <p className="mt-2 text-xl font-semibold text-sky-900">{formatPrice(summary.today?.cardSales || 0)}</p>
          </div>
          <div className="rounded-[1.25rem] border border-amber-100 bg-amber-50 px-4 py-4">
            <p className="text-xs uppercase tracking-[0.2em] text-amber-700">{ui.mixedSales}</p>
            <p className="mt-2 text-xl font-semibold text-amber-900">{formatPrice(summary.today?.mixedSales || 0)}</p>
          </div>
        </div>
        <div className="mt-4 space-y-3">
          {(summary.recentTodaySales || []).length ? summary.recentTodaySales.map((sale) => {
            const badge = paymentBadge(sale.paymentMethod);
            return (
              <div key={sale._id} className="rounded-[1.25rem] border border-[#e3eaf3] px-4 py-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-[#0f1f38]">{sale.invoiceNumber || String(sale._id || '').slice(-8)}</p>
                    <p className="mt-1 text-xs text-[#5b6f8c]">{sale.customerName || '-'}</p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${badge.className}`}>{badge.label}</span>
                </div>
                <div className="mt-3 flex items-center justify-between gap-3 text-xs text-[#5b6f8c]">
                  <span>{new Date(sale.createdAt).toLocaleTimeString()}</span>
                  <span>{ui.qty}: {sale.itemsCount || 0}</span>
                  <span className="text-sm font-semibold text-[#0f1f38]">{formatPrice(sale.total || 0)}</span>
                </div>
              </div>
            );
          }) : <p className="text-sm text-[#66799a]">{ui.noRecentSales}</p>}
        </div>
      </section>

      <section className="rounded-[2rem] border border-[#dbe3ee] bg-white p-5 shadow-[0_20px_60px_rgba(15,42,77,0.08)]">
        <div className="flex items-center justify-between gap-3">
          <div><p className="text-xs uppercase tracking-[0.3em] text-[#235397]">{ui.lastSale}</p><h3 className="mt-2 font-serif text-2xl text-[#0f1f38]">{ui.lastSale}</h3></div>
          {lastOrder ? <button onClick={() => printReceipt(lastOrder)} className="rounded-full border border-[#cad8ea] px-4 py-2 text-sm font-semibold text-[#0f1f38] hover:bg-[#f3f7fc]">{ui.printReceipt}</button> : null}
        </div>
        {lastOrder ? (
          <div className="mt-4 space-y-2 text-sm text-[#52637d]">
            <div className="flex items-center justify-between"><span>{ui.invoice}</span><span className="font-semibold text-[#0f1f38]">{lastOrder.invoiceNumber || String(lastOrder._id || '').slice(-8)}</span></div>
            <div className="flex items-center justify-between"><span>{ui.customer}</span><span className="font-semibold text-[#0f1f38]">{lastOrder.shippingAddress?.fullName || '-'}</span></div>
            <div className="flex items-center justify-between"><span>{ui.total}</span><span className="font-semibold text-[#0f1f38]">{formatPrice(lastOrder.total || 0)}</span></div>
            <button onClick={() => voidSale(lastOrder._id)} className="mt-3 w-full rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 hover:bg-red-100">{ui.voidSale}</button>
          </div>
        ) : <p className="mt-4 text-sm text-[#66799a]">{ui.noRecentSales}</p>}
      </section>

      <section className="rounded-[2rem] border border-[#dbe3ee] bg-white p-5 shadow-[0_20px_60px_rgba(15,42,77,0.08)]">
        <h3 className="text-xs uppercase tracking-[0.3em] text-[#235397]">{ui.recentSales}</h3>
        <div className="mt-4 space-y-3">{(summary.recentSales || []).length ? summary.recentSales.map((sale) => (<div key={sale._id} className="rounded-[1.25rem] border border-[#e3eaf3] px-4 py-3"><div className="flex items-center justify-between gap-3 text-sm"><span className="font-semibold text-[#0f1f38]">{sale.invoiceNumber || String(sale._id || '').slice(-8)}</span><div className="flex items-center gap-2"><span className="text-[#52637d]">{formatPrice(sale.total || 0)}</span><button onClick={() => voidSale(sale._id)} className="rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-100">{ui.voidSale}</button></div></div><div className="mt-2 flex items-center justify-between gap-3 text-xs text-[#5b6f8c]"><span>{sale.customerName || '-'}</span><span>{new Date(sale.createdAt).toLocaleTimeString()}</span></div></div>)) : <p className="text-sm text-[#66799a]">{ui.noRecentSales}</p>}</div>
      </section>

      <section className="rounded-[2rem] border border-[#dbe3ee] bg-white p-5 shadow-[0_20px_60px_rgba(15,42,77,0.08)]">
        <h3 className="text-xs uppercase tracking-[0.3em] text-[#235397]">{ui.topProducts}</h3>
        <div className="mt-4 space-y-3">{(summary.topProducts || []).length ? summary.topProducts.map((item, index) => (<div key={`${item.product || index}`} className="flex items-center justify-between gap-3 rounded-[1.25rem] border border-[#e3eaf3] px-4 py-3"><div><p className="font-semibold text-[#0f1f38]">{item.name || '-'}</p><p className="mt-1 text-xs text-[#5b6f8c]">{ui.qty}: {item.quantitySold || item.quantity || 0}</p></div><span className="text-sm font-semibold text-[#0f1f38]">{formatPrice(item.revenue || 0)}</span></div>)) : <p className="text-sm text-[#66799a]">{ui.noTopProducts}</p>}</div>
      </section>

      <section className="rounded-[2rem] border border-[#dbe3ee] bg-white p-5 shadow-[0_20px_60px_rgba(15,42,77,0.08)]">
        <div className="flex items-center justify-between gap-3"><h3 className="text-xs uppercase tracking-[0.3em] text-[#235397]">{ui.lowStock}</h3>{summary.month?.bestDay ? <span className="text-xs text-[#5b6f8c]">{ui.bestDay}: {summary.month.bestDay.date}</span> : null}</div>
        <div className="mt-4 space-y-3">{(summary.lowProducts || []).length ? summary.lowProducts.map((product) => { const stock = Number(product.stock || 0); const tone = getStockTone(stock); return <div key={product._id} className="flex items-center justify-between gap-3 rounded-[1.25rem] border border-[#e3eaf3] px-4 py-3"><div><p className="font-semibold text-[#0f1f38]">{getLocalizedValue(product.name)}</p><p className="mt-1 text-xs text-[#5b6f8c]">{ui.stock}: {stock}</p></div><span className={`rounded-full px-3 py-1 text-xs font-semibold ${tone.className}`}>{tone.label}</span></div>; }) : <p className="text-sm text-[#66799a]">{ui.noLowStock}</p>}</div>
      </section>

      <section className="rounded-[2rem] border border-[#dbe3ee] bg-white p-5 shadow-[0_20px_60px_rgba(15,42,77,0.08)]">
        <div className="flex items-center justify-between gap-3">
          <div><p className="text-xs uppercase tracking-[0.3em] text-[#235397]">{ui.monthlyPerformance}</p><h3 className="mt-2 font-serif text-2xl text-[#0f1f38]">{ui.monthlyPerformance}</h3></div>
          <span className="rounded-full border border-[#dbe3ee] bg-[#f3f7fc] px-4 py-2 text-xs font-semibold text-[#52637d]">{formatPrice(monthSales)}</span>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-[1.25rem] border border-[#e3eaf3] bg-[#fbfdff] px-4 py-4">
            <p className="text-xs uppercase tracking-[0.2em] text-[#235397]">{ui.monthInvoicesLabel}</p>
            <p className="mt-2 text-xl font-semibold text-[#0f1f38]">{monthInvoices}</p>
          </div>
          <div className="rounded-[1.25rem] border border-[#e3eaf3] bg-[#fbfdff] px-4 py-4">
            <p className="text-xs uppercase tracking-[0.2em] text-[#235397]">{ui.averageInvoice}</p>
            <p className="mt-2 text-xl font-semibold text-[#0f1f38]">{formatPrice(monthlyAverageTicket)}</p>
          </div>
          <div className="rounded-[1.25rem] border border-[#e3eaf3] bg-[#fbfdff] px-4 py-4">
            <p className="text-xs uppercase tracking-[0.2em] text-[#235397]">{ui.bestSalesDay}</p>
            <p className="mt-2 text-sm font-semibold text-[#0f1f38]">{summary.month?.bestDay ? summary.month.bestDay.date : ui.noBestDay}</p>
          </div>
        </div>
      </section>
    </>
  );
}
