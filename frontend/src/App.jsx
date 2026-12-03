import { useCallback, useEffect, useState } from 'react';
import { getSite } from './api';
import { useReveal, useTheme } from './hooks';
import Header from './components/Header.jsx';
import { Hero, About, Companies, Projects } from './components/Sections.jsx';
import Contact from './components/Contact.jsx';

export default function App() {
  const { theme, toggle } = useTheme();
  const [site, setSite] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setError('');
    getSite().then(setSite).catch((e) => setError(e.message));
  }, []);

  useEffect(() => { load(); }, [load]);
  useReveal(Boolean(site));

  if (error) {
    return (
      <div className="state" role="alert">
        <h1>We couldn’t load the page</h1>
        <p>{error}</p>
        <button className="btn" onClick={load}>Try again</button>
      </div>
    );
  }
  if (!site) {
    return <div className="state" role="status"><p>Loading…</p></div>;
  }

  const { settings: s, principles, companies, projects } = site;
  return (
    <>
      <Header settings={s} theme={theme} onToggleTheme={toggle} />
      <main>
        <Hero s={s} />
        <About s={s} principles={principles} />
        <Companies s={s} companies={companies} />
        <Projects s={s} projects={projects} />
        <Contact s={s} />
      </main>
      <footer>
        <div className="container">
          <span>© {new Date().getFullYear()} Landmark Residential Construction</span>
          <span>Prototype website · Group company names are demo placeholders</span>
        </div>
      </footer>
    </>
  );
}
