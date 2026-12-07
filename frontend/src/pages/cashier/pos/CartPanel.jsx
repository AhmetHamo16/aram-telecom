// The items in the sale being rung up.
export default function CartPanel({ ui, formatPrice, cart, clearSale, updateQuantity }) {
  return (
    <section className="rounded-[2rem] border border-[#dbe3ee] bg-white p-5 shadow-[0_20px_60px_rgba(15,42,77,0.08)]">
      <div className="flex items-center justify-between gap-4">
        <div><p className="text-xs uppercase tracking-[0.3em] text-[#235397]">{ui.currentSale}</p><h3 className="mt-2 font-serif text-3xl text-[#0f1f38]">{ui.currentSale}</h3></div>
        <button onClick={clearSale} className="rounded-full border border-[#c9d6e6] px-4 py-2 text-sm font-semibold text-[#0f1f38] hover:bg-[#f3f7fc]">{ui.clearSale}</button>
      </div>
      <div className="mt-5 space-y-4">
        {cart.length === 0 ? (
          <div className="rounded-[1.5rem] border border-dashed border-[#c9d6e6] px-4 py-10 text-center text-[#66799a]">{ui.emptySale}</div>
        ) : (
          cart.map((item) => (
            <div key={item._id} className="flex gap-4 rounded-[1.5rem] border border-[#e3eaf3] p-4">
              <img src={item.image} alt={item.name} className="h-20 w-20 rounded-2xl object-cover" onError={(event) => { event.currentTarget.src = '/placeholder.svg'; }} />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3">
                  <div><p className="font-semibold text-[#0f1f38]">{item.name}</p><p className="mt-1 text-xs uppercase tracking-[0.2em] text-[#5b6f8c]">{item.sku || '-'}</p></div>
                  <button onClick={() => updateQuantity(item._id, 0)} className="text-sm font-semibold text-[#b94c4c]">{ui.remove}</button>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <div className="inline-flex items-center rounded-full border border-[#cfdcec] bg-[#f8fbff]"><button onClick={() => updateQuantity(item._id, item.quantity - 1)} className="px-3 py-2 text-lg text-[#0f1f38]">-</button><span className="px-4 text-sm font-semibold text-[#0f1f38]">{item.quantity}</span><button onClick={() => updateQuantity(item._id, item.quantity + 1)} className="px-3 py-2 text-lg text-[#0f1f38]">+</button></div>
                  <p className="text-lg font-semibold text-[#0f1f38]">{formatPrice(item.price * item.quantity)}</p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
