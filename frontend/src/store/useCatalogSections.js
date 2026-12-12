// Which store sections and brands have products right now, so links to empty ones (used phones,
// PlayStation, accessories, a brand with nothing listed…) are hidden until something is added.
import { useEffect } from 'react';
import { create } from 'zustand';
import { productService } from '../services/productService';
import { catalogSection, phoneBrand } from '../utils/catalog';

const CACHE_KEY = 'aram-filled-sections';
const BRANDS_KEY = 'aram-filled-brands';
// The "Accessories" links cover all of these sections.
export const ACCESSORY_SECTIONS = ['accessories', 'audio', 'chargers', 'power-banks', 'cases'];

const cached = (key) => {
  try {
    const list = JSON.parse(localStorage.getItem(key));
    return Array.isArray(list) ? new Set(list) : null;
  } catch {
    return null;
  }
};
const remember = (key, set) => {
  try { localStorage.setItem(key, JSON.stringify([...set])); } catch { /* private mode */ }
};

const store = create((set, get) => ({
  // null until known: links stay visible rather than flicker on first visit.
  filled: cached(CACHE_KEY),
  brands: cached(BRANDS_KEY),
  loading: false,
  loaded: false,
  fromProducts: (products) => {
    if (!Array.isArray(products)) return;
    const listed = products.filter((p) => catalogSection(p));
    const filled = new Set(listed.map(catalogSection));
    // Same key the brand pages use: "iphone" for Apple, "samsung", "xiaomi"…
    const brands = new Set(listed.map((p) => phoneBrand(p).toLowerCase()).filter(Boolean));
    remember(CACHE_KEY, filled);
    remember(BRANDS_KEY, brands);
    set({ filled, brands, loaded: true });
  },
  load: () => {
    if (get().loading || get().loaded) return;
    set({ loading: true });
    productService.getProducts({ catalog: 1 }, { timeout: 15000 })
      .then((result) => get().fromProducts(result?.data))
      .catch(() => {})
      .finally(() => set({ loading: false }));
  },
}));

const useCatalog = (pick) => {
  const value = store(pick);
  const load = store((state) => state.load);
  useEffect(() => { load(); }, [load]);
  return value;
};

export const useFilledSections = () => useCatalog((state) => state.filled);
export const useFilledBrands = () => useCatalog((state) => state.brands);

export const rememberSections = (products) => store.getState().fromProducts(products);

// True when the section has products (or while that is not known yet).
export const hasSection = (filled, slug) => !filled || filled.has(slug);

// Brands the store wants on show even before their first product is added.
// All four showcase brands stay visible so the brand grid and menus are always full.
const ALWAYS_SHOWN_BRANDS = new Set(['samsung', 'iphone', 'xiaomi', 'poco']);

// True when the brand (showcase key such as "iphone" or "poco") has products, or while unknown.
export const hasBrand = (brands, key) => !brands || ALWAYS_SHOWN_BRANDS.has(key) || brands.has(key);

// Where an "Accessories" link should go, or null when there are no accessories at all.
export const accessoriesLink = (filled) => {
  if (!filled) return '/shop?category=accessories';
  const slug = ACCESSORY_SECTIONS.find((s) => filled.has(s));
  return slug ? `/shop?category=${slug}` : null;
};
