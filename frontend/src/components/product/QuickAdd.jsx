import React, { useState } from 'react';
import { splitColors } from '../../utils/colors';
import toast from 'react-hot-toast';
import useCartStore from '../../store/cartStore';
import useCurrencyStore from '../../store/useCurrencyStore';
import { swatchOf } from '../../utils/swatches';
import { optionSize } from '../../utils/catalog';
import { effectivePrice } from '../../utils/pricing';
import OptionSheet from './OptionSheet';

const TEXT = {
  ar: { color: 'اختر اللون', option: 'اختر اللون والسعة', close: 'إغلاق', out: 'نفد', added: 'تمت الإضافة إلى السلة' },
  en: { color: 'Choose a colour', option: 'Choose colour and capacity', close: 'Close', out: 'Sold out', added: 'Added to cart' },
  tr: { color: 'Renk seçin', option: 'Renk ve kapasite seçin', close: 'Kapat', out: 'Tükendi', added: 'Sepete eklendi' },
};

// What the shopper can pick when adding from a product card: variants, or plain colours.
const optionsOf = (product) => {
  if (product.variants?.length) {
    return product.variants.map((v) => ({
      key: v._id || `${v.color}-${v.size}`,
      color: v.color, size: optionSize(v.size), stock: Number(v.stock || 0),
      price: effectivePrice(product, v), variant: v,
    }));
  }
  const colors = splitColors(product.availableColors);
  return colors.length > 1 ? colors.map((c) => ({ key: c, color: c, stock: Number(product.stock || 0), price: effectivePrice(product) })) : [];
};

/**
 * "Add to cart" from a card. One buyable option goes straight into the cart;
 * several open a small picker so the shopper chooses the colour first.
 */
export default function useQuickAdd(product, language) {
  const t = TEXT[language] || TEXT.tr;
  const addItem = useCartStore((s) => s.addItem);
  const formatPrice = useCurrencyStore((s) => s.formatPrice);
  const [open, setOpen] = useState(false);
  const options = optionsOf(product);
  const buyable = options.filter((o) => o.stock > 0);

  const addOption = (o) => {
    if (!o) addItem({ ...product, price: effectivePrice(product) }, 1, splitColors(product.availableColors)[0] || null);
    else if (o.variant) addItem({ ...product, selectedVariant: o.variant, selectedColor: o.color, size: o.size, price: o.price, _variantId: o.variant._id }, 1, o.color || null);
    else addItem({ ...product, price: o.price }, 1, o.color);
    setOpen(false);
    toast.success(t.added, { duration: 1800 });
  };

  const add = () => {
    if (buyable.length > 1) setOpen(true);
    else addOption(buyable[0]);
  };

  const name = product.name?.[language] || product.name?.en || '';
  const hasSizes = options.some((o) => o.size);
  const picker = open ? (
    <OptionSheet title={hasSizes ? t.option : t.color} name={name} close={() => setOpen(false)} closeLabel={t.close}>
      {options.map((o) => {
        const swatch = swatchOf(o.color);
        return (
          <button key={o.key} type="button" className="aram-pick-option" disabled={o.stock <= 0} onClick={() => addOption(o)}>
            <span className="aram-pick-swatch" style={swatch ? { background: swatch } : undefined} aria-hidden="true" />
            <span className="aram-pick-label">{[o.color, o.size].filter(Boolean).join(' · ')}</span>
            <span className="aram-pick-price">{o.stock > 0 ? formatPrice(o.price) : t.out}</span>
          </button>
        );
      })}
    </OptionSheet>
  ) : null;

  return { add, picker, needsChoice: buyable.length > 1, soldOut: options.length > 0 && buyable.length === 0 };
}
