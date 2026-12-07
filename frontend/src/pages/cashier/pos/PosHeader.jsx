// Top bar of the cashier screen: shift state and today's totals.
export default function PosHeader({ ui, formatPrice, summary, currentShift, resettingDemo, handleResetDemoData }) {
  return (
    <section className="rounded-[1.5rem] border border-[#dbe3ee] bg-[linear-gradient(135deg,#fbfdff,#eaf0f7)] px-5 py-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.35em] text-[#235397]">{ui.eyebrow}</p>
          <h1 className="mt-1 font-serif text-2xl text-[#0f1f38] md:text-3xl">{ui.title}</h1>
          {import.meta.env.DEV && <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleResetDemoData}
              disabled={resettingDemo}
              className="rounded-full border border-[#c97f74] bg-[#fff5f3] px-5 py-3 text-xs font-bold uppercase tracking-[0.18em] text-[#9b4135] shadow-sm transition hover:bg-[#ffe9e4] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {resettingDemo ? '...' : ui.resetDemo}
            </button>
            <p className="text-xs text-[#5b6f8c]">{ui.resetDemoHint}</p>
          </div>}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className={`rounded-full px-4 py-2 text-xs font-semibold ${currentShift ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-amber-50 text-amber-800 border border-amber-200'}`}>
            {currentShift ? ui.shiftOpenState : ui.shiftIdleState}
          </span>
          <div className="rounded-2xl border border-[#dbe3ee] bg-white px-4 py-2 text-center"><p className="text-[10px] uppercase tracking-[0.2em] text-[#235397]">{ui.salesToday}</p><p className="text-lg font-semibold text-[#0f1f38]">{formatPrice(summary.today?.totalSales || 0)}</p></div>
          <div className="rounded-2xl border border-[#dbe3ee] bg-white px-4 py-2 text-center"><p className="text-[10px] uppercase tracking-[0.2em] text-[#235397]">{ui.invoicesToday}</p><p className="text-lg font-semibold text-[#0f1f38]">{summary.today?.invoices || 0}</p></div>
        </div>
      </div>
    </section>
  );
}
