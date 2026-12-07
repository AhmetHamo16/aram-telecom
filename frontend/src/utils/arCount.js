// Arabic counted nouns: 2 → dual, 3–10 → plural, otherwise the singular after the number.
export const arCount = (n, one, two, few) => {
  const count = Number(n) || 0;
  if (count === 2) return two;
  if (count >= 3 && count <= 10) return `${count} ${few}`;
  return `${count} ${one}`;
};

// "{n} products" in the shopper's language: Arabic switches to the plural for 3–10.
export const productCount = (n, language, word) => {
  const count = Number(n) || 0;
  if (language !== 'ar') return `${count} ${word}`;
  return `${count} ${count >= 3 && count <= 10 ? 'منتجات' : 'منتج'}`;
};
