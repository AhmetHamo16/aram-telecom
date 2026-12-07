// Totals and the buttons that complete the sale.
export default function SaleSummary({ ui, formatPrice, saleSuccessNotice, totals, completeSale, saleButtonDisabled, submitting, saleDisabledReason, currentShift, openShift, shiftLoading }) {
  return (
    <section className="rounded-[2rem] border border-[#dbe3ee] bg-white p-5 shadow-[0_20px_60px_rgba(15,42,77,0.08)]">
      <h3 className="text-xs uppercase tracking-[0.3em] text-[#235397]">{ui.summary}</h3>
      {saleSuccessNotice ? (
        <div className="mt-4 rounded-[1.25rem] border border-emerald-200 bg-emerald-50 px-4 py-4 text-sm font-semibold text-emerald-900 shadow-sm">
          {saleSuccessNotice}
        </div>
      ) : null}
      <div className="mt-4 space-y-3 text-sm text-[#52637d]">
        <div className="flex items-center justify-between"><span>{ui.subtotal}</span><span className="font-semibold text-[#0f1f38]">{formatPrice(totals.subtotal)}</span></div>
        <div className="flex items-center justify-between"><span>{ui.pieces}</span><span className="font-semibold text-[#0f1f38]">{totals.pieces}</span></div>
        <div className="flex items-center justify-between"><span>{ui.discount}</span><span className="font-semibold text-[#0f1f38]">{formatPrice(totals.appliedDiscount)}</span></div>
      </div>
      <div className="mt-5 rounded-[1.5rem] bg-[#eaf0f7] px-4 py-4"><div className="flex items-center justify-between"><span className="text-sm font-semibold text-[#52637d]">{ui.total}</span><span className="text-2xl font-semibold text-[#0f1f38]">{formatPrice(totals.total)}</span></div></div>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <button onClick={() => completeSale(false)} disabled={saleButtonDisabled} className="w-full rounded-[1.5rem] bg-[#0f1f38] px-5 py-4 text-sm font-semibold text-[#f5f8fc] transition hover:bg-[#1d1730] disabled:cursor-not-allowed disabled:bg-[#8b7b70] disabled:text-[#f7efe6] disabled:opacity-100">{submitting ? ui.processing : ui.completeSale}</button>
        <button type="button" onClick={() => completeSale(true)} disabled={saleButtonDisabled} className="w-full rounded-[1.5rem] border border-[#cad8ea] bg-[#f3f7fc] px-5 py-4 text-sm font-semibold text-[#0f1f38] transition hover:bg-[#f3e7d9] disabled:cursor-not-allowed disabled:border-[#d8cbbd] disabled:bg-[#f3ede6] disabled:text-[#8b7b70] disabled:opacity-100">{submitting ? ui.processing : ui.completeAndPrint}</button>
      </div>
      {saleDisabledReason ? (
        <p className="mt-3 text-center text-xs font-medium text-[#235397]">{saleDisabledReason}</p>
      ) : null}
      {!currentShift ? (
        <button
          type="button"
          onClick={openShift}
          disabled={shiftLoading}
          className="mt-3 w-full rounded-[1.25rem] border border-[#d8c3aa] bg-[#f3f7fc] px-4 py-3 text-sm font-semibold text-[#0f1f38] transition hover:bg-[#f3e5d3] disabled:cursor-not-allowed disabled:bg-[#efe6dc] disabled:text-[#52637d] disabled:opacity-100"
          >
            {ui.openShiftNow}
          </button>
      ) : null}
    </section>
  );
}
