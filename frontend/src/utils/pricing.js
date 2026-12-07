// The selling price, using the same rule as the server (backend/services/orderService):
// a sale price counts only when it is above 0 and below the normal price, and a colour or
// storage option's own sale price, when above 0, replaces the product's price.
export function effectivePrice(product, variant) {
  const price = Number(product?.price) || 0;
  const sale = Number(product?.salePrice);
  const base = sale > 0 && sale < price ? sale : price;
  const optionSale = Number(variant?.salePrice);
  return optionSale > 0 ? optionSale : base;
}

// True when the shown price is lower than the normal price (for the struck-through old price).
export const isDiscounted = (product, variant) => effectivePrice(product, variant) < (Number(product?.price) || 0);
