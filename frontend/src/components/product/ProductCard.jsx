import React from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Heart, ShoppingCart, Eye } from 'lucide-react';
import useTranslation from '../../hooks/useTranslation';
import useCurrencyStore from '../../store/useCurrencyStore';
import useWishlistStore from '../../store/useWishlistStore';
import useCartStore from '../../store/cartStore';
import { getAvailableStock, getStockLevel } from '../../utils/stock';
import { getProductFallbackImage, resolveProductImage } from '../../utils/assets';
import { isUsedCondition } from '../../utils/catalog';

// Common color names (English, Arabic, Turkish) -> swatch color. Unknown names are not drawn.
const SWATCHES = {
  black: '#111827', 'أسود': '#111827', siyah: '#111827', 'midnight': '#1f2937', 'graphite': '#3f3f46',
  white: '#f9fafb', 'أبيض': '#f9fafb', beyaz: '#f9fafb', 'starlight': '#f3efe6',
  blue: '#2563eb', 'أزرق': '#2563eb', mavi: '#2563eb', navy: '#1e3a8a',
  red: '#dc2626', 'أحمر': '#dc2626', kirmizi: '#dc2626', 'kırmızı': '#dc2626',
  green: '#16a34a', 'أخضر': '#16a34a', yesil: '#16a34a', 'yeşil': '#16a34a',
  gold: '#d4a64a', 'ذهبي': '#d4a64a', altin: '#d4a64a', 'altın': '#d4a64a',
  silver: '#c0c4cc', 'فضي': '#c0c4cc', gumus: '#c0c4cc', 'gümüş': '#c0c4cc',
  gray: '#9ca3af', grey: '#9ca3af', 'رمادي': '#9ca3af', gri: '#9ca3af', titanium: '#a8a29e', 'تيتانيوم': '#a8a29e',
  purple: '#7c3aed', 'بنفسجي': '#7c3aed', mor: '#7c3aed', lavender: '#c4b5fd',
  pink: '#ec4899', 'وردي': '#ec4899', pembe: '#ec4899',
  orange: '#f97316', 'برتقالي': '#f97316', turuncu: '#f97316',
  yellow: '#facc15', 'أصفر': '#facc15', sari: '#facc15', 'sarı': '#facc15',
  brown: '#92400e', 'بني': '#92400e', kahverengi: '#92400e',
};
const swatchOf = (name) => {
  const key = String(name || '').trim().toLowerCase();
  return SWATCHES[key] || SWATCHES[key.split(/\s+/).pop()] || null;
};

const COPY = {
  ar: { add: 'أضف للسلة', choose: 'اختر الخيارات', details: 'عرض التفاصيل', inStock: 'متوفر', low: (n) => `متبقي ${n} فقط`, out: 'غير متوفر حاليًا', soon: 'قريبًا', added: 'تمت الإضافة إلى السلة', wish: 'إضافة إلى المفضلة', wishAdded: 'تمت الإضافة إلى المفضلة', used: 'مستعمل', isNew: 'جديد', best: 'الأكثر طلبًا' },
  en: { add: 'Add to cart', choose: 'Choose options', details: 'View details', inStock: 'In stock', low: (n) => `Only ${n} left`, out: 'Out of stock', soon: 'Coming soon', added: 'Added to cart', wish: 'Add to wishlist', wishAdded: 'Added to wishlist', used: 'Used', isNew: 'New', best: 'Best seller' },
  tr: { add: 'Sepete ekle', choose: 'Seçenekleri gör', details: 'Detayları gör', inStock: 'Stokta', low: (n) => `Son ${n} adet`, out: 'Stokta yok', soon: 'Yakında', added: 'Sepete eklendi', wish: 'Favorilere ekle', wishAdded: 'Favorilere eklendi', used: 'İkinci el', isNew: 'Yeni', best: 'Çok satan' },
};

const ProductCard = ({ product }) => {
  const { language } = useTranslation('product');
  const t = COPY[language] || COPY.en;
  const formatPrice = useCurrencyStore((state) => state.formatPrice);
  const addItem = useCartStore((state) => state.addItem);
  const toggleWishlistItem = useWishlistStore((state) => state.toggleItem);
  const isSaved = useWishlistStore((state) => state.items.some((item) => (item._id || item.id) === (product._id || product.id)));

  const pick = (field) => (field && typeof field === 'object' ? field[language] || field.en || field.ar || field.tr : field) || '';
  const name = pick(product.name) || 'ARAM';
  const description = String(pick(product.description)).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  const fallbackImage = getProductFallbackImage(product);
  const image = resolveProductImage(product, fallbackImage);
  const path = `/product/${encodeURIComponent(product.slug || product._id || product.id)}`;

  const stock = getAvailableStock(product);
  const stockLevel = getStockLevel(stock);
  const hasDiscount = product.salePrice > 0 && product.salePrice < product.price;
  const price = hasDiscount ? product.salePrice : product.price;
  const discountPct = hasDiscount ? Math.round(100 - (product.salePrice / product.price) * 100) : 0;
  const variants = product.variants || [];
  const needsChoice = variants.length > 1;

  const colors = [...new Set([...variants.map((v) => v.color), ...(product.availableColors || [])].map((c) => String(c || '').trim()).filter(Boolean))]
    .map((c) => ({ name: c, color: swatchOf(c) }))
    .filter((c) => c.color)
    .slice(0, 6);

  const badge = isUsedCondition(product) ? { text: t.used, cls: 'is-used' }
    : product.badges?.includes('New') ? { text: t.isNew, cls: 'is-new' }
    : (product.badges?.includes('Featured') || product.isFeatured) ? { text: t.best, cls: 'is-best' }
    : null;

  const addToCart = () => {
    const variant = variants.find((v) => v.stock > 0);
    const variantPrice = variant ? (variant.salePrice || variant.price || price) : price;
    addItem(variant ? { ...product, selectedVariant: variant, selectedColor: variant.color, size: variant.size, price: variantPrice, _variantId: variant._id } : { ...product, price }, 1, variant?.color || null);
    toast.success(t.added, { duration: 1800 });
  };

  const toggleWishlist = () => {
    toggleWishlistItem(product);
    if (!isSaved) toast.success(t.wishAdded, { duration: 1800 });
  };

  return (
    <article className="aram-card">
      <div className="aram-card-media">
        <Link to={path} tabIndex={-1} aria-hidden="true">
          <img src={image} alt="" loading="lazy" onError={(event) => { event.currentTarget.src = fallbackImage; }} />
        </Link>
        <button type="button" className="aram-card-heart" onClick={toggleWishlist} aria-label={`${t.wish} · ${name}`} aria-pressed={isSaved}>
          <Heart size={18} fill={isSaved ? 'currentColor' : 'none'} />
        </button>
        <div className="aram-card-badges">
          {hasDiscount && <span className="is-sale">−{discountPct}%</span>}
          {badge && <span className={badge.cls}>{badge.text}</span>}
          {stockLevel === 'out' && <span className="is-soon">{t.soon}</span>}
        </div>
      </div>

      <div className="aram-card-body">
        <h3><Link to={path}>{name}</Link></h3>
        {description && <p className="aram-card-desc">{description}</p>}

        {colors.length > 0 && (
          <div className="aram-card-colors" aria-label={colors.map((c) => c.name).join(', ')}>
            {colors.map((c) => <span key={c.name} title={c.name} style={{ background: c.color }} />)}
          </div>
        )}

        <div className="aram-card-price">
          <strong>{formatPrice(price || 0)}</strong>
          {hasDiscount && <del>{formatPrice(product.price)}</del>}
        </div>

        <p className={`aram-card-stock ${stockLevel === 'out' ? 'is-out' : stockLevel === 'critical' ? 'is-low' : ''}`}>
          <span aria-hidden="true" />
          {stockLevel === 'out' ? t.out : stockLevel === 'critical' ? t.low(stock) : t.inStock}
        </p>

        <div className="aram-card-actions">
          {stockLevel === 'out' ? (
            <button type="button" className="aram-card-buy" disabled><ShoppingCart size={17} />{t.soon}</button>
          ) : needsChoice ? (
            <Link to={path} className="aram-card-buy"><ShoppingCart size={17} />{t.choose}</Link>
          ) : (
            <button type="button" className="aram-card-buy" onClick={addToCart}><ShoppingCart size={17} />{t.add}</button>
          )}
          <Link to={path} className="aram-card-more"><Eye size={17} />{t.details}</Link>
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
