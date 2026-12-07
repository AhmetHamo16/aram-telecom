import React from 'react';
import { Trash2 } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import useCartStore from '../../store/cartStore';
import useLangStore from '../../store/useLangStore';
import useCurrencyStore from '../../store/useCurrencyStore';
import { resolveProductImage } from '../../utils/assets';
import { getAvailableStock } from '../../utils/stock';

const CartDrawer = () => {
  const { items, isDrawerOpen, closeDrawer, removeItem, updateQuantity, getTotal } = useCartStore();
  const { language } = useLangStore();
  const formatPrice = useCurrencyStore((s) => s.formatPrice);
  const navigate = useNavigate();
  const location = useLocation();
  const prevPath = React.useRef(location.pathname);

  const col = { ar: 1, en: 2, tr: 3 }[language] || 2;
  const copy = {
    title:    ['', 'سلة التسوق', 'Shopping Cart', 'Sepetim'][col],
    empty:    ['', 'السلة فارغة', 'Your cart is empty', 'Sepet boş'][col],
    cont:     ['', 'تابع التسوق', 'Continue shopping', 'Alışverişe devam'][col],
    sub:      ['', 'المجموع', 'Subtotal', 'Ara toplam'][col],
    note:     ['', 'الشحن يُحسب عند الدفع', 'Shipping calculated at checkout', 'Kargo ödemede hesaplanır'][col],
    checkout: ['', 'إتمام الشراء', 'Checkout', 'Ödemeye geç'][col],
    view:     ['', 'عرض السلة', 'View cart', 'Sepeti gör'][col],
    remove:   ['', 'حذف', 'Remove', 'Kaldır'][col],
    max:      ['', 'الحد الأقصى', 'Max stock reached', 'Maksimum stok'][col],
  };

  React.useEffect(() => {
    if (isDrawerOpen && prevPath.current !== location.pathname) closeDrawer();
    prevPath.current = location.pathname;
  }, [location.pathname, isDrawerOpen, closeDrawer]);

  if (!isDrawerOpen) return null;

  const total = getTotal();
  const count = items.reduce((s, i) => s + i.quantity, 0);

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 200, display: 'flex', justifyContent: 'flex-end' }}>
      {/* Backdrop */}
      <div
        onClick={closeDrawer}
        style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,.55)', backdropFilter: 'blur(4px)', animation: 'fadeIn .25s' }}
      />

      {/* Drawer */}
      <div style={{
        position: 'relative', width: '100%', maxWidth: 440,
        height: '100%', display: 'flex', flexDirection: 'column',
        background: '#fff', boxShadow: '-8px 0 48px rgba(0,0,0,.18)',
        animation: 'slideInRight .3s cubic-bezier(.22,1,.36,1)',
      }}>
        <style>{`
          @keyframes fadeIn{from{opacity:0}to{opacity:1}}
          @keyframes slideInRight{from{transform:translateX(100%)}to{transform:translateX(0)}}
        `}</style>

        {/* Header */}
        <div style={{ padding: '20px 24px', borderBottom: '1px solid #f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#fff' }}>
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 800, color: '#1a1a2e', margin: 0 }}>{copy.title}</h2>
            <p style={{ fontSize: 12, color: '#aab', margin: '2px 0 0', fontWeight: 600 }}>{col === 1 ? `${count} ${count >= 3 && count <= 10 ? 'منتجات' : 'منتج'}` : `${count} ${['', '', 'items', 'ürün'][col]}`}</p>
          </div>
          <button onClick={closeDrawer} style={{ width: 36, height: 36, borderRadius: '50%', border: '1.5px solid #eee', background: '#fafafa', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="16" height="16" fill="none" stroke="#555" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>

        {/* Items */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          {items.length === 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1, gap: 16, padding: 32 }}>
              <div style={{ width: 80, height: 80, borderRadius: '50%', background: '#f4f6fa', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="36" height="36" fill="none" stroke="#c0c8d8" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/></svg>
              </div>
              <p style={{ fontSize: 15, fontWeight: 700, color: '#8899bb', margin: 0 }}>{copy.empty}</p>
              <button onClick={closeDrawer} style={{ marginTop: 4, padding: '10px 24px', borderRadius: 10, border: '1.5px solid #e56b00', background: 'transparent', color: '#e56b00', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>
                {copy.cont}
              </button>
            </div>
          ) : (
            items.map((item, idx) => {
              const id = item._id || item.id || idx;
              const name = item.name?.[language] || item.name?.en || item.name || '—';
              const img = resolveProductImage(item, '/placeholder.svg');
              const avail = getAvailableStock(item, item.selectedVariant || null);
              const atMax = item.quantity >= avail && avail > 0;
              const price = item.salePrice || item.price || 0;

              return (
                <div key={`${id}-${item._variantId || item.selectedColor}`} style={{ display: 'flex', gap: 14, padding: '12px 0', borderBottom: '1px solid #f5f5f5' }}>
                  {/* Image */}
                  <Link to={`/product/${item.slug || id}`} onClick={closeDrawer} style={{ flexShrink: 0 }}>
                    <div style={{ width: 72, height: 72, borderRadius: 10, overflow: 'hidden', background: '#f5f5f5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <img src={img} alt={name} style={{ width: '100%', height: '100%', objectFit: 'contain', padding: 4 }} onError={e => { e.currentTarget.src = '/placeholder.svg'; }} />
                    </div>
                  </Link>
                  {/* Info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <Link to={`/product/${item.slug || id}`} onClick={closeDrawer} style={{ textDecoration: 'none' }}>
                      <p style={{ fontSize: 13, fontWeight: 700, color: '#1a1a2e', lineHeight: 1.4, marginBottom: 4, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{name}</p>
                    </Link>
                    {item.selectedColor && <p style={{ fontSize: 11, color: '#aab', margin: '0 0 6px' }}>{item.selectedColor}</p>}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      {/* Qty controls */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: 0, border: '1.5px solid #eee', borderRadius: 8, overflow: 'hidden' }}>
                        <button onClick={() => item.quantity > 1 ? updateQuantity(id, item.quantity - 1, item._variantId) : removeItem(id, item._variantId)}
                          style={{ width: 30, height: 30, border: 'none', background: '#fafafa', cursor: 'pointer', fontSize: 16, fontWeight: 700, color: '#555', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>−</button>
                        <span style={{ width: 32, textAlign: 'center', fontSize: 13, fontWeight: 700, color: '#1a1a2e' }}>{item.quantity}</span>
                        <button onClick={() => !atMax && updateQuantity(id, item.quantity + 1, item._variantId)}
                          style={{ width: 30, height: 30, border: 'none', background: atMax ? '#f9f9f9' : '#fafafa', cursor: atMax ? 'not-allowed' : 'pointer', fontSize: 16, fontWeight: 700, color: atMax ? '#ddd' : '#555', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>+</button>
                      </div>
                      {/* Price */}
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: 15, fontWeight: 800, color: '#e56b00' }}>{formatPrice(price * item.quantity)}</div>
                        {item.quantity > 1 && <div style={{ fontSize: 10, color: '#bbb' }}>{formatPrice(price)} ×{item.quantity}</div>}
                      </div>
                    </div>
                    <button onClick={() => removeItem(id, item._variantId)} style={{ marginTop: 6, fontSize: 11, color: '#ccc', background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontWeight: 600 }}>
                      <Trash2 size={12} style={{ verticalAlign: '-2px' }} aria-hidden="true" /> {copy.remove}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div style={{ padding: '16px 24px 24px', borderTop: '1px solid #f0f0f0', background: '#fff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ fontSize: 13, color: '#888', fontWeight: 600 }}>{copy.sub}</span>
              <span style={{ fontSize: 18, fontWeight: 900, color: '#1a1a2e' }}>{formatPrice(total)}</span>
            </div>
            <p style={{ fontSize: 11, color: '#bbb', marginBottom: 16, fontWeight: 500 }}>{copy.note}</p>
            <button onClick={() => { closeDrawer(); navigate('/checkout'); }}
              style={{ width: '100%', padding: '14px', borderRadius: 12, border: 'none', background: 'linear-gradient(135deg,#1a1a2e,#2d2d4e)', color: '#fff', fontWeight: 800, fontSize: 15, cursor: 'pointer', marginBottom: 10, boxShadow: '0 4px 16px rgba(26,26,46,.3)', transition: 'transform .15s', letterSpacing: '-.2px' }}>
              {copy.checkout} →
            </button>
            <button onClick={() => { closeDrawer(); navigate('/cart'); }}
              style={{ width: '100%', padding: '11px', borderRadius: 12, border: '1.5px solid #e4e9f2', background: 'transparent', color: '#3a4a60', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>
              {copy.view}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartDrawer;
