import React from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import useTranslation from '../../hooks/useTranslation';
import useCurrencyStore from '../../store/useCurrencyStore';
import useWishlistStore from '../../store/useWishlistStore';
import { getAvailableStock, getStockLevel } from '../../utils/stock';
import { getProductFallbackImage, resolveProductImage } from '../../utils/assets';
import { toWhatsAppUrl } from '../../utils/whatsapp';
import { isUsedCondition } from '../../utils/catalog';
import { useContext } from 'react';
import { StoreContent } from '../../utils/storeInfo';

const ProductCard = ({ product, showOptions = false }) => {
  const storeWhatsApp = useContext(StoreContent)?.contactInfo?.whatsapp;
  const toggleWishlistStoreItem = useWishlistStore((state) => state.toggleItem);
  const isSaved = useWishlistStore((state) => state.items.some(item => (item._id || item.id) === (product._id || product.id)));
  const { language } = useTranslation('product');
  const formatPrice = useCurrencyStore((state) => state.formatPrice);

  const labels = {
    en: {
      wishlistAdded: 'Added to wishlist',
      addToWishlist: 'Add to wishlist',
      critical: (count) => `Only ${count} left`,
      out: 'Will be back very soon',
    },
    ar: {
      wishlistAdded: 'تمت الإضافة إلى المفضلة',
      addToWishlist: 'إضافة إلى المفضلة',
      critical: (count) => `متبقي ${count} فقط`,
      out: 'سيتوفر قريبًا من جديد',
    },
    tr: {
      wishlistAdded: 'Favorilere eklendi',
      addToWishlist: 'Favorilere ekle',
      critical: (count) => `Yalnizca ${count} adet kaldi`,
      out: 'Cok yakinda yeniden stokta olacak',
    },
  };

  const copy = labels[language] || labels.en;
  const badgeCopy = {
    en: { new: 'New', featured: 'Best Seller' },
    ar: { new: 'جديد', featured: 'الأكثر طلباً' },
    tr: { new: 'Yeni', featured: 'Cok Satan' },
  }[language] || { new: 'New', featured: 'Best Seller' };
  const quickOrderCopy = {
    en: {
      label: 'Quick Order',
      message: (name, price) => `Hello ARAM, I would like to order: ${name}\nPrice: ${price}`,
    },
    ar: {
      label: 'اطلب سريع',
      message: (name, price) => `مرحباً ARAM، أريد طلب: ${name}\nالسعر: ${price}`,
    },
    tr: {
      label: 'Hizli Siparis',
      message: (name, price) => `Merhaba ARAM, su urunu siparis vermek istiyorum: ${name}\nFiyat: ${price}`,
    },
  }[language] || {
    label: 'Quick Order',
    message: (name, price) => `Hello ARAM, I would like to order: ${name}\nPrice: ${price}`,
  };

  const toggleWishlist = (item) => {
    toggleWishlistStoreItem(item);
    if (!isSaved) {
      toast.success(copy.wishlistAdded, { duration: 2000 });
    }
  };

  const langName =
    language === 'ar' ? product.name?.ar : language === 'tr' ? product.name?.tr : product.name?.en;
  const safeName = langName || product.name?.en || (typeof product.name === 'string' ? product.name : 'Unknown');
  const categoryFallbackImage = getProductFallbackImage(product);
  const image = resolveProductImage(product, categoryFallbackImage);
  const availableStock = getAvailableStock(product);
  const stockLevel = getStockLevel(availableStock);
  const stocked = product.variants?.filter(option => option.stock > 0) || [];
  const options = (field, fallback) => [...new Set((product.variants?.length
    ? stocked.map(option => option[field]) : availableStock > 0 ? fallback || [] : [])
    .map(value => value?.trim()).filter(value => value && !/^standard$/i.test(value)))];
  const colors = showOptions ? options('color', product.availableColors) : [];
  const sizes = showOptions ? options('size', product.availableSizes).filter(value => /\d\s*(?:gb|tb|mb|جيجا|جيغا|تيرا)/i.test(value)) : [];
  const hasNewBadge = product.badges?.includes('New');
  const hasFeaturedBadge = product.badges?.includes('Featured') || product.isFeatured || Number(product.reviewCount || 0) >= 3;
  const badgeLabel = hasNewBadge ? badgeCopy.new : hasFeaturedBadge ? badgeCopy.featured : null;
  const productLink = new URL('/product/' + encodeURIComponent(product.slug || product._id || product.id), window.location.origin).href;
  const quickOrderUrl = toWhatsAppUrl(storeWhatsApp, [quickOrderCopy.message(safeName, formatPrice(product.salePrice || product.price || 0)), product.sku, productLink].filter(Boolean).join('\n'));

  return (
    <div className="group relative flex min-h-[330px] w-full flex-col overflow-hidden rounded-[24px] border border-[#cadcf0] bg-[linear-gradient(180deg,#f8fbff_0%,#eef5fc_55%,#eef5fc_100%)] shadow-[0_14px_38px_rgba(25,58,99,0.08)] transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_22px_56px_rgba(25,58,99,0.16)] dark:border-[#3869a0] dark:bg-[linear-gradient(180deg,#112748_0%,#112748_100%)] dark:shadow-[0_18px_48px_rgba(0,0,0,0.5)] sm:h-[470px] sm:rounded-[28px] lg:h-[530px]">
      <div className="relative h-[205px] w-full overflow-hidden rounded-b-[26px] bg-transparent dark:bg-[linear-gradient(180deg,#cadcf0_0%,#87acd5_58%,#3869a0_100%)] dark:p-5 sm:h-[74%] sm:rounded-b-[30px] sm:dark:p-6">
        <button
          type="button"
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            toggleWishlist(product);
          }}
          className="absolute right-3 top-3 z-30 flex h-10 w-10 items-center justify-center rounded-full bg-white/92 shadow-sm backdrop-blur transition-all duration-300 hover:bg-[#eef5fc] dark:bg-[#112748] dark:text-[#eef5fc] dark:shadow-[0_8px_18px_rgba(0,0,0,0.32)] dark:hover:bg-[#153962] sm:right-4 sm:top-4"
          aria-label={copy.addToWishlist}
          aria-pressed={isSaved}
        >
          <svg
            className={`h-5 w-5 transition-colors ${isSaved ? 'fill-black text-black dark:fill-[#eef5fc] dark:text-[#eef5fc]' : 'text-gray-400 hover:text-black dark:text-[#eef5fc]/75 dark:hover:text-[#eef5fc]'}`}
            fill={isSaved ? 'currentColor' : 'none'}
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1"
              d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
            />
          </svg>
        </button>

        <Link to={`/product/${product.slug || product._id || product.id}`} className="block h-full w-full">
          <img
            src={image}
            alt={safeName}
            loading="lazy"
            className="h-full w-full object-contain object-center bg-[radial-gradient(circle_at_top,#f8fbff_0%,#eef5fc_58%,#cadcf0_100%)] p-2.5 transition-transform duration-1000 ease-out group-hover:scale-105 dark:bg-transparent dark:p-0 sm:p-5"
            onError={(event) => {
              event.currentTarget.src = categoryFallbackImage;
            }}
          />
        </Link>

        <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/18 to-transparent"></div>

        {isUsedCondition(product) && (
          <div className="absolute bottom-3 left-3 z-20 rounded-full bg-[#e56b00] px-2.5 py-1 text-[10px] font-bold text-white shadow sm:bottom-4 sm:left-4">
            {{ ar: 'مستعمل', en: 'Used', tr: 'İkinci el' }[language] || 'Used'}
          </div>
        )}

        {badgeLabel && (
          <div className="absolute left-3 top-3 z-20 rounded-full bg-[#112748] px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-[#eef5fc] shadow-[0_10px_18px_rgba(25,58,99,0.16)] sm:left-4 sm:top-4 sm:px-3 sm:text-[10px] sm:tracking-[0.22em]">
            {badgeLabel}
          </div>
        )}

        {stockLevel === 'critical' && (
          <div className="absolute bottom-4 left-4 z-20 rounded-full bg-[#235397] px-3 py-1 text-[11px] font-semibold tracking-wide text-white shadow-sm">
            {copy.critical(availableStock)}
          </div>
        )}

        {stockLevel === 'out' && (
          <div className="absolute inset-x-4 bottom-4 z-20 rounded-2xl border border-[#cadcf0] bg-white/95 px-3 py-2 text-center text-[11px] font-medium text-[#235397] shadow-sm backdrop-blur dark:border-[var(--border-color)] dark:bg-[var(--bg-card)] dark:text-[var(--text-primary)]">
            {copy.out}
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between px-3 pb-4 pt-3 text-center sm:h-[26%] sm:px-5 sm:pb-5 sm:pt-4">
        <div className="mx-auto mb-2 h-px w-10 bg-[#87acd5] dark:bg-[#87acd5] sm:mb-3 sm:w-12"></div>
        <Link to={`/product/${product.slug || product._id || product.id}`} className="block">
          <h3
            className="line-clamp-2 min-h-[2.7rem] font-serif text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[#112748] dark:text-[#eef5fc] sm:min-h-0 sm:text-[15px] sm:tracking-[0.2em]"
            title={safeName}
          >
            {safeName}
          </h3>
        </Link>

        <div className="mt-2 flex min-h-[42px] items-center justify-center gap-1.5 sm:mt-3 sm:min-h-0 sm:gap-2">
          {showOptions && product.salePrice > 0 && product.salePrice < product.price ? (
            <><del>{formatPrice(product.price)}</del><strong>{formatPrice(product.salePrice)}</strong></>
          ) : product.isSale ? (
            <>
              <span className="text-[10px] font-light text-gray-400 line-through sm:text-xs">
                {formatPrice(product.oldPrice)}
              </span>
              <span className="rounded-full border border-[#cadcf0] bg-white/88 px-3 py-2 text-[13px] font-bold tracking-[0.08em] text-[#112748] shadow-sm dark:border-[#87acd5] dark:bg-[#eef5fc] dark:text-[#112748] dark:shadow-[0_10px_24px_rgba(0,0,0,0.35)] sm:px-4 sm:text-base sm:tracking-[0.14em]">
                {formatPrice(product.price)}
              </span>
            </>
          ) : (
            <span className="rounded-full border border-[#cadcf0] bg-white/88 px-3 py-2 text-[13px] font-bold tracking-[0.08em] text-[#112748] shadow-sm dark:border-[#87acd5] dark:bg-[#eef5fc] dark:text-[#112748] dark:shadow-[0_10px_24px_rgba(0,0,0,0.35)] sm:px-4 sm:text-base sm:tracking-[0.14em]">
              {formatPrice(product.price)}
            </span>
          )}
        </div>
        <small>{product.reviewCount > 0 ? <><span aria-hidden="true" style={{color:'#a45d00'}}>★ </span>{Number(product.rating).toFixed(1)} / 5 ({product.reviewCount})</> : {ar:'بلا تقييمات بعد',en:'Not rated yet',tr:'Henüz puanlanmadı'}[language]}</small>
        {sizes.length > 0 && <p className="aram-option-line"><bdi>{sizes.join(' / ')}</bdi></p>}
        {colors.length > 0 && <p className="aram-option-line">{colors.join(' · ')}</p>}
        {stockLevel !== 'out' && (
          <a
            href={quickOrderUrl}
            target="_blank"
            rel="noreferrer"
            onClick={(event) => event.stopPropagation()}
            className="mx-auto mt-2 inline-flex min-h-[34px] items-center justify-center rounded-full bg-[#25D366] px-3 py-2 text-[10px] font-bold uppercase tracking-[0.12em] text-white shadow-[0_8px_18px_rgba(37,211,102,0.22)] transition hover:bg-[#128C7E] sm:px-4 sm:text-[11px]"
          >
            {{ar:'اطلب الآن · واتساب',en:'Order on WhatsApp',tr:'WhatsApp ile sipariş'}[language]}
          </a>
        )}
      </div>
    </div>
  );
};

export default ProductCard;
