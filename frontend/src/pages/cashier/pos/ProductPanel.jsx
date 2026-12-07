// Barcode input, search, category and brand tabs, and the product grid.
import { resolveAssetUrl } from '../../../utils/assets';
import { effectivePrice } from '../../../utils/pricing';

const resolveImageUrl = (value) => resolveAssetUrl(value, '/placeholder.svg');

export default function ProductPanel({ ui, formatPrice, products, categoryTabs, brandTabs, filteredProducts, loading, allLabel, activeCategory, setActiveCategory, activeBrand, setActiveBrand, scannerInputRef, searchInputRef, scannerCode, setScannerCode, handleScannerKeyDown, search, setSearch, handleSearchKeyDown, chosenVariants, setChosenVariants, getStockTone, getLocalizedValue, addToCart }) {
  return (
    <section className="flex min-h-0 flex-col rounded-[1.75rem] border border-[#dbe3ee] bg-white p-4 shadow-[0_20px_60px_rgba(15,42,77,0.08)] xl:h-[calc(100vh-11rem)]">
      <div className="grid gap-3 lg:grid-cols-2">
            <div className="rounded-[1.25rem] border border-[#dbe3ee] bg-[linear-gradient(135deg,#f8fbff,#eaf0f7)] p-3">
              <div className="flex gap-3">
                <input ref={scannerInputRef} value={scannerCode} onChange={(event) => setScannerCode(event.target.value)} onKeyDown={handleScannerKeyDown} placeholder={ui.scannerInput} className="w-full rounded-2xl border border-[#cfdcec] bg-white px-4 py-3 text-sm font-medium text-[#0f1f38] outline-none placeholder:text-[#8a98ad] focus:border-[#235397]" />
                <button type="button" onClick={() => scannerInputRef.current?.focus()} className="rounded-2xl bg-[#1d1730] px-4 py-3 text-sm font-semibold text-white hover:bg-[#0f1f38]">{ui.focusScanner}</button>
              </div>
              <p className="mt-2 text-xs text-[#5b6f8c]">{ui.scanHint}</p>
              <p className="mt-1 text-[11px] font-medium text-[#235397]">{ui.scannerShortcutHint}</p>
            </div>
            <div className="flex gap-3">
              <input ref={searchInputRef} value={search} onChange={(event) => setSearch(event.target.value)} onKeyDown={handleSearchKeyDown} placeholder={ui.search} className="w-full rounded-2xl border border-[#cfdcec] bg-[#f8fbff] px-4 py-3 text-sm text-[#0f1f38] outline-none placeholder:text-[#8a98ad]" />
              <div className="flex gap-3">
                <button type="button" onClick={() => setSearch('')} className="rounded-2xl border border-[#cfdcec] px-4 py-3 text-sm font-semibold text-[#52637d] hover:bg-[#f3f7fc]">{ui.searchAction}</button>
              </div>
            </div>
      </div>

      <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
        {[{ id: 'all', label: allLabel, count: products.length }, ...categoryTabs].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => { setActiveCategory(tab.id); setActiveBrand('all'); }}
            className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition ${activeCategory === tab.id ? 'border-[#1D6FE0] bg-[#1D6FE0] text-white shadow-sm' : 'border-[#cfdcec] bg-[#f8fbff] text-[#0f1f38] hover:border-[#1D6FE0]'}`}
          >
            {tab.label} <span className={`ms-1 text-xs ${activeCategory === tab.id ? 'text-blue-100' : 'text-[#7d90ab]'}`}>{tab.count}</span>
          </button>
        ))}
      </div>

      {brandTabs.length > 1 ? (
        <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
          {[{ id: 'all', label: allLabel }, ...brandTabs].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveBrand(tab.id)}
              className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${activeBrand === tab.id ? 'bg-[#0f1f38] text-white' : 'bg-[#eef3f9] text-[#33496a] hover:bg-[#dfe8f3]'}`}
            >
              {tab.label}{tab.count ? <span className="ms-1 opacity-60">{tab.count}</span> : null}
            </button>
          ))}
        </div>
      ) : null}

      <div className="mt-3 min-h-0 flex-1 overflow-y-auto pe-1">
      {loading ? (
        <div className="py-16 text-center text-[#52637d]">...</div>
      ) : filteredProducts.length === 0 ? (
        <div className="py-16 text-center text-[#52637d]">{ui.noProducts}</div>
      ) : (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 2xl:grid-cols-4">
          {filteredProducts.map((product) => {
            const chosen = product.variants?.find((v) => v._id === chosenVariants[product._id]);
            const stock = chosen ? Number(chosen.stock || 0) : product.variants?.length ? product.variants.reduce((sum, v) => sum + Number(v.stock || 0), 0) : Number(product.stock || 0);
            const tone = getStockTone(stock);
            return (
              <article key={product._id} className="flex flex-col overflow-hidden rounded-[1.25rem] border border-[#dbe3ee] bg-[#fbfdff] shadow-sm transition hover:border-[#1D6FE0] hover:shadow-md">
                <button type="button" onClick={() => addToCart(product)} disabled={stock <= 0} className="relative block aspect-[4/3] overflow-hidden bg-[#eaf0f7] disabled:opacity-50" aria-label={ui.addToSale}>
                  <img src={resolveImageUrl(product.images?.[0])} alt={getLocalizedValue(product.name)} className="h-full w-full object-cover" onError={(event) => { event.currentTarget.src = '/placeholder.svg'; }} />
                  <span className={`absolute top-2 start-2 rounded-full px-2 py-0.5 text-[10px] font-semibold ${tone.className}`}>{stock}</span>
                </button>
                <div className="flex flex-1 flex-col p-3">
                  <h3 className="line-clamp-2 text-sm font-semibold leading-5 text-[#0f1f38]">{getLocalizedValue(product.name)}</h3>
                  <p className="mt-0.5 truncate text-[10px] uppercase tracking-[0.15em] text-[#7d90ab]">{product.sku || '-'}</p>
                  <p className="mt-2 text-lg font-semibold text-[#0f1f38]">{formatPrice(effectivePrice(product))}</p>
                  {product.variants?.length > 0 && <select aria-label={ui.addToSale} value={chosenVariants[product._id] || product.variants.find(v=>v.stock>0)?._id || ''} onChange={e=>setChosenVariants({...chosenVariants,[product._id]:e.target.value})} className="mt-2 w-full rounded-lg border border-[#cfdcec] bg-white px-2 py-1.5 text-xs text-[#0f1f38]">{product.variants.map(v=><option key={v._id} value={v._id} disabled={!v.stock}>{[v.color, v.size !== 'Standard' ? v.size : ''].filter(Boolean).join(' · ')} ({v.stock || 0})</option>)}</select>}
                  <button onClick={() => addToCart(product)} disabled={stock <= 0} className="mt-auto w-full rounded-xl bg-[#0f1f38] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#1D6FE0] disabled:cursor-not-allowed disabled:bg-[#9fb0c8]" style={{ marginTop: '0.6rem' }}>{ui.addToSale}</button>
                </div>
              </article>
            );
          })}
        </div>
      )}
      </div>
    </section>
  );
}
