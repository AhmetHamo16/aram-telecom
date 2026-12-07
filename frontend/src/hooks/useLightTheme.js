import { useLayoutEffect } from 'react';

// Admin and cashier screens are designed for light mode only. The storefront's dark mode
// lives on <html class="dark">, so switch it off here and put it back when leaving.
export default function useLightTheme() {
  useLayoutEffect(() => {
    const root = document.documentElement;
    const wasDark = root.classList.contains('dark');
    root.classList.remove('dark');
    root.style.colorScheme = 'light';
    return () => {
      const dark = localStorage.getItem('theme') === 'dark' || (wasDark && localStorage.getItem('theme') !== 'light');
      root.classList.toggle('dark', dark);
      root.style.colorScheme = dark ? 'dark' : 'light';
    };
  }, []);
}
