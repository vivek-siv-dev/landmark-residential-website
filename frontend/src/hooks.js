import { useCallback, useEffect, useState } from 'react';

export function useTheme() {
  const [theme, setTheme] = useState(() => document.documentElement.getAttribute('data-theme') || 'light');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggle = useCallback(() => {
    setTheme((t) => {
      const next = t === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('landmark-theme', next); } catch { /* storage unavailable */ }
      return next;
    });
  }, []);

  return { theme, toggle };
}

// Fades elements with the "reveal" class in as they scroll into view.
export function useReveal(ready) {
  useEffect(() => {
    if (!ready) return undefined;
    const els = document.querySelectorAll('.reveal:not(.show)');
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('show'));
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('show');
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.15 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ready]);
}

// Returns the id of the section currently in the middle of the screen.
export function useActiveSection(ids, ready) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    if (!ready) return undefined;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [ids, ready]);
  return active;
}
