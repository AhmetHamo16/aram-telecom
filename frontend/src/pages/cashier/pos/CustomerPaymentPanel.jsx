// Customer details, payment method (with the cash/card split) and discount.
export default function CustomerPaymentPanel({ ui, formatPrice, language, customerName, setCustomerName, customerPhone, setCustomerPhone, notes, setNotes, paymentMethod, setPaymentMethod, cashPart, setCashPart, cardPart, setCardPart, totals, mixedDifference, discountType, setDiscountType, discountAmount, setDiscountAmount, reason, setReason }) {
  return (
    <section className="rounded-[2rem] border border-[#dbe3ee] bg-[linear-gradient(180deg,#f8fbff,#eaf0f7)] p-5 shadow-[0_20px_60px_rgba(15,42,77,0.08)]">
      <h3 className="text-xs uppercase tracking-[0.3em] text-[#235397]">{ui.customerDetails}</h3>
      <p className="mt-3 text-sm leading-7 text-[#4f6280]">{ui.walkInHint}</p>
      <div className="mt-5 space-y-4">
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setCustomerName(ui.walkInCustomer)} className="rounded-full border border-[#cfdcec] bg-[#f8fbff] px-4 py-2 text-xs font-semibold text-[#0f1f38] transition hover:bg-[#eaf0f7]">{ui.walkInCustomer}</button>
          <button type="button" onClick={() => { setCustomerName(''); setCustomerPhone(''); setNotes(''); }} className="rounded-full border border-[#cfdcec] bg-white px-4 py-2 text-xs font-semibold text-[#52637d] transition hover:bg-[#f3f7fc]">{ui.clearCustomer}</button>
        </div>
        <div>
          <label className="mb-2 block text-sm font-semibold text-[#0f1f38]">{ui.customerName}</label>
          <input value={customerName} onChange={(event) => setCustomerName(event.target.value)} placeholder={ui.customerName} className="w-full rounded-2xl border border-[#cfdcec] bg-white px-4 py-3 text-sm text-[#0f1f38] outline-none placeholder:text-[#7d90ab] focus:border-[#235397]" />
        </div>
        <div>
          <label className="mb-2 block text-sm font-semibold text-[#0f1f38]">{ui.customerPhone}</label>
          <input value={customerPhone} onChange={(event) => setCustomerPhone(event.target.value)} placeholder={ui.customerPhone} className="w-full rounded-2xl border border-[#cfdcec] bg-white px-4 py-3 text-sm text-[#0f1f38] outline-none placeholder:text-[#7d90ab] focus:border-[#235397]" />
        </div>
        <div>
          <label className="mb-2 block text-sm font-semibold text-[#0f1f38]">{ui.notes}</label>
          <textarea value={notes} onChange={(event) => setNotes(event.target.value)} placeholder={ui.notes} rows={3} className="w-full rounded-2xl border border-[#cfdcec] bg-white px-4 py-3 text-sm text-[#0f1f38] outline-none placeholder:text-[#7d90ab] focus:border-[#235397]" />
        </div>
        <div>
          <label className="mb-2 block text-sm font-semibold text-[#0f1f38]">{ui.paymentMethod}</label>
          <select
            value={paymentMethod}
            onChange={(event) => {
              const nextMethod = event.target.value;
              setPaymentMethod(nextMethod);
              if (nextMethod !== 'mixed') {
                setCashPart('');
                setCardPart('');
              } else {
                setCashPart(String(totals.total || ''));
                setCardPart('0');
              }
            }}
            className="w-full rounded-2xl border border-[#cfdcec] bg-white px-4 py-3 text-sm text-[#0f1f38] outline-none focus:border-[#235397]"
          >
            <option value="cash">{ui.cash}</option>
            <option value="card">{ui.card}</option>
            <option value="mixed">{ui.mixed}</option>
          </select>
        </div>
        {paymentMethod === 'mixed' ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#0f1f38]">{ui.cashPart}</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={cashPart}
                onChange={(event) => setCashPart(event.target.value)}
                className="w-full rounded-2xl border border-[#cfdcec] bg-white px-4 py-3 text-sm text-[#0f1f38] outline-none placeholder:text-[#7d90ab] focus:border-[#235397]"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#0f1f38]">{ui.cardPart}</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={cardPart}
                onChange={(event) => setCardPart(event.target.value)}
                className="w-full rounded-2xl border border-[#cfdcec] bg-white px-4 py-3 text-sm text-[#0f1f38] outline-none placeholder:text-[#7d90ab] focus:border-[#235397]"
              />
            </div>
            <div className="sm:col-span-2 rounded-2xl border border-[#e3eaf3] bg-[#f8fbff] px-4 py-4">
              <div className="flex items-center justify-between gap-3 text-sm text-[#4f6280]">
                <span className="font-semibold">{ui.mixedBalance}</span>
                <span className={`font-semibold ${Math.abs(mixedDifference) <= 0.01 ? 'text-emerald-700' : 'text-red-600'}`}>
                  {formatPrice(mixedDifference)}
                </span>
              </div>
            </div>
          </div>
        ) : null}
        <div>
          <label className="mb-2 block text-sm font-semibold text-[#0f1f38]">{ui.discount}</label>
          <select aria-label={ui.discount} value={discountType} onChange={e=>setDiscountType(e.target.value)}><option value="fixed">{ui.discount}</option><option value="percentage">%</option></select>
          <input type="number" min="0" step="0.01" value={discountAmount} onChange={(event) => setDiscountAmount(event.target.value)} placeholder={ui.discount} className="w-full rounded-2xl border border-[#cfdcec] bg-white px-4 py-3 text-sm text-[#0f1f38] outline-none placeholder:text-[#7d90ab] focus:border-[#235397]" />
          {Number(discountAmount)>0 && <input required value={reason} onChange={e=>setReason(e.target.value)} placeholder={{ar:'سبب الخصم',tr:'İndirim nedeni',en:'Discount reason'}[language]}/>} 
        </div>
      </div>
    </section>
  );
}
