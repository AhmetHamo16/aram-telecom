// Which store sections have products right now, so links to empty sections (used phones,
// PlayStation, accessories…) are hidden until something is added to them.
import { useEffect } from 'react';
import { create } from 'zustand';
import { productService } from '../services/productService';
import { catalogSection } from '../utils/catalog';

const CACHE_KEY = 'aram-filled-sections';
// The "Accessories" links cover all of these sections.
export const ACCESSORY_SECTIONS = ['accessories', 'audio', 'chargers', 'power-banks', 'cases'];

const cached = () => {
  try {
    const list = JSON.parse(localStorage.getItem(CACHE_KEY));
    return Array.isArray(list) ? new Set(list) : null;
  } catch {
    return null;
  }
};

const store = create((set, get) => ({
  // null until known: links stay visible rather than flicker on first visit.
  filled: cached(),
  loading: false,
  loaded: false,
  fromProducts: (products) => {
    if (!Array.isArray(products)) return;
    const filled = new Set(products.map(catalogSection).filter(Boolean));
    try { localStorage.setItem(CACHE_KEY, JSON.stringify([...filled])); } catch { /* private mode */ }
    set({ filled, loaded: true });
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

export const useFilledSections = () => {
  const filled = store((state) => state.filled);
  const load = store((state) => state.load);
  useEffect(() => { load(); }, [load]);
  return filled;
};

export const rememberSections = (products) => store.getState().fromProducts(products);

// True when the section has products (or while that is not known yet).
export const hasSection = (filled, slug) => !filled || filled.has(slug);

// Where an "Accessories" link should go, or null when there are no accessories at all.
export const accessoriesLink = (filled) => {
  if (!filled) return '/shop?category=accessories';
  const slug = ACCESSORY_SECTIONS.find((s) => filled.has(s));
  return slug ? `/shop?category=${slug}` : null;
};
