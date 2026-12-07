// Opening and closing the cashier shift, with the expected and counted amounts.
export default function ShiftPanel({ ui, formatPrice, user, currentShift, actualCash, setActualCash, actualCard, setActualCard, shiftNotes, setShiftNotes, openingFloat, setOpeningFloat, openShift, closeShift, shiftLoading }) {
  return (
    <section className="rounded-[2rem] border border-[#dbe3ee] bg-white p-5 shadow-[0_20px_60px_rgba(15,42,77,0.08)]">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-[#235397]">{ui.shiftControl}</p>
          <h3 className="mt-2 font-serif text-3xl text-[#0f1f38]">{ui.activeShift}</h3>
          {user?.name ? <p className="mt-2 text-sm text-[#5b6f8c]">{ui.cashier}: {user.name}</p> : null}
        </div>
        <span className={`rounded-full px-4 py-2 text-xs font-semibold ${currentShift ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-stone-100 text-stone-600 border border-stone-200'}`}>
          {currentShift ? ui.shiftOpenState : ui.shiftIdleState}
        </span>
      </div>

      {currentShift ? (
        <div className="mt-5 space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-[1.25rem] border border-[#e3eaf3] bg-[#f3f7fc] px-4 py-4">
              <p className="text-xs uppercase tracking-[0.2em] text-[#235397]">{ui.shiftStartedAt}</p>
              <p className="mt-2 text-sm font-semibold text-[#0f1f38]">{new Date(currentShift.openedAt).toLocaleString()}</p>
            </div>
            <div className="rounded-[1.25rem] border border-[#e3eaf3] bg-[#f3f7fc] px-4 py-4">
              <p className="text-xs uppercase tracking-[0.2em] text-[#235397]">{ui.openingFloat}</p>
              <p className="mt-2 text-sm font-semibold text-[#0f1f38]">{formatPrice(currentShift.openingFloat || 0)}</p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-[1.25rem] border border-emerald-200 bg-emerald-50 px-4 py-4 shadow-sm">
              <p className="text-xs uppercase tracking-[0.2em] text-emerald-700">{ui.expectedCash}</p>
              <p className="mt-2 text-xl font-semibold text-emerald-900">{formatPrice(currentShift.expectedCash || 0)}</p>
            </div>
            <div className="rounded-[1.25rem] border border-sky-200 bg-sky-50 px-4 py-4 shadow-sm">
              <p className="text-xs uppercase tracking-[0.2em] text-sky-700">{ui.expectedCard}</p>
              <p className="mt-2 text-xl font-semibold text-sky-900">{formatPrice(currentShift.expectedCard || 0)}</p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#0f1f38]">{ui.actualCash}</label>
              <input type="number" min="0" step="0.01" value={actualCash} onChange={(event) => setActualCash(event.target.value)} className="w-full rounded-2xl border border-[#cfdcec] bg-white px-4 py-3 text-sm text-[#0f1f38] outline-none focus:border-[#235397]" />
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#0f1f38]">{ui.actualCard}</label>
              <input type="number" min="0" step="0.01" value={actualCard} onChange={(event) => setActualCard(event.target.value)} className="w-full rounded-2xl border border-[#cfdcec] bg-white px-4 py-3 text-sm text-[#0f1f38] outline-none focus:border-[#235397]" />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#0f1f38]">{ui.shiftNotes}</label>
            <textarea value={shiftNotes} onChange={(event) => setShiftNotes(event.target.value)} rows={3} className="w-full rounded-2xl border border-[#cfdcec] bg-white px-4 py-3 text-sm text-[#0f1f38] outline-none focus:border-[#235397]" />
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-[1.25rem] border border-[#e3eaf3] bg-[#fbfdff] px-4 py-4">
              <p className="text-xs uppercase tracking-[0.2em] text-[#235397]">{ui.invoice}</p>
              <p className="mt-2 text-xl font-semibold text-[#0f1f38]">{currentShift.invoicesCount || 0}</p>
            </div>
            <div className="rounded-[1.25rem] border border-[#e3eaf3] bg-[#fbfdff] px-4 py-4">
              <p className="text-xs uppercase tracking-[0.2em] text-[#235397]">{ui.pieces}</p>
              <p className="mt-2 text-xl font-semibold text-[#0f1f38]">{currentShift.piecesCount || 0}</p>
            </div>
            <div className="rounded-[1.25rem] border border-[#e3eaf3] bg-[#fbfdff] px-4 py-4">
              <p className="text-xs uppercase tracking-[0.2em] text-[#235397]">{ui.variance}</p>
              <p className={`mt-2 text-xl font-semibold ${Number((Number(actualCash || 0) + Number(actualCard || 0)) - Number(currentShift.expectedTotal || 0)) >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>
                {formatPrice((Number(actualCash || 0) + Number(actualCard || 0)) - Number(currentShift.expectedTotal || 0))}
              </p>
            </div>
          </div>

          <button onClick={closeShift} disabled={shiftLoading} className="w-full rounded-[1.5rem] bg-[#1d1730] px-5 py-4 text-sm font-semibold text-[#f5f8fc] transition hover:bg-[#0f1f38] disabled:cursor-not-allowed disabled:bg-[#766d86] disabled:text-[#f1f5fa] disabled:opacity-100">
            {ui.closeShift}
          </button>
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          <p className="text-sm leading-7 text-[#4f6280]">{ui.noShift}</p>
          <div>
            <label className="mb-2 block text-sm font-semibold text-[#0f1f38]">{ui.openingFloat}</label>
            <input type="number" min="0" step="0.01" value={openingFloat} onChange={(event) => setOpeningFloat(event.target.value)} className="w-full rounded-2xl border border-[#cfdcec] bg-white px-4 py-3 text-sm text-[#0f1f38] outline-none focus:border-[#235397]" />
          </div>
          <div>
            <label className="mb-2 block text-sm font-semibold text-[#0f1f38]">{ui.shiftNotes}</label>
            <textarea value={shiftNotes} onChange={(event) => setShiftNotes(event.target.value)} rows={3} className="w-full rounded-2xl border border-[#cfdcec] bg-white px-4 py-3 text-sm text-[#0f1f38] outline-none focus:border-[#235397]" />
          </div>
          <button onClick={openShift} disabled={shiftLoading} className="w-full rounded-[1.5rem] bg-[#5aa2ff] px-5 py-4 text-sm font-semibold text-[#1d1730] transition hover:bg-[#c2994c] disabled:cursor-not-allowed disabled:bg-[#e5c78c] disabled:text-[#4a3727] disabled:opacity-100">
            {ui.openShift}
          </button>
        </div>
      )}
    </section>
  );
}
