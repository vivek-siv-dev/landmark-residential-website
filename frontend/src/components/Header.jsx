import { useEffect, useState } from 'react';
import { useActiveSection } from '../hooks';

const LINKS = [
  ['home', 'Home'],
  ['about', 'About'],
  ['companies', 'Our Companies'],
  ['projects', 'Projects'],
  ['contact', 'Contact'],
];
const IDS = LINKS.map(([id]) => id);

export default function Header({ settings, theme, onToggleTheme }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const active = useActiveSection(IDS, true);

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrolled(window.scrollY > 20);
      setProgress(max > 0 ? window.scrollY / max : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const dark = theme === 'dark';
  return (
    <>
      <div className="progress" style={{ transform: `scaleX(${progress})` }} aria-hidden="true" />
      <header className={scrolled ? 'scrolled' : ''}>
        <div className="container nav">
          <a className="brand" href="#home">
            {settings.brand_name} <span>{settings.brand_tagline}</span>
          </a>
          <div className="nav-right">
            <nav className={`nav-links ${open ? 'open' : ''}`} aria-label="Main">
              {LINKS.map(([id, label]) => (
                <a
                  key={id}
                  href={`#${id}`}
                  className={active === id ? 'active' : ''}
                  onClick={() => setOpen(false)}
                >
                  {label}
                </a>
              ))}
            </nav>
            <button
              className="theme-btn"
              onClick={onToggleTheme}
              aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {dark ? '☀️' : '🌙'}
            </button>
            <button
              className="menu-btn"
              onClick={() => setOpen((o) => !o)}
              aria-label={open ? 'Close navigation' : 'Open navigation'}
              aria-expanded={open}
            >
              {open ? '×' : '☰'}
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
