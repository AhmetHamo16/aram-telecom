import { useEffect } from 'react';

// Sets the browser tab title while the page is shown, and puts the previous one back after.
export default function usePageTitle(title) {
  useEffect(() => {
    if (!title) return undefined;
    const previous = document.title;
    document.title = `${title} | ARAM Telecom`;
    return () => { document.title = previous; };
  }, [title]);
}
