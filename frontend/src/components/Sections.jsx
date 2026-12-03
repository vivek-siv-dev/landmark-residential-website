const bg = (url) => (url ? { '--img': `url(${JSON.stringify(url)})` } : undefined);

export function Hero({ s }) {
  const lines = s.hero_title.split('\n');
  return (
    <section className="hero" id="home" style={bg(s.hero_image_url)}>
      <div className="container hero-content">
        <div className="eyebrow">{s.hero_eyebrow}</div>
        <h1>
          {lines.map((line, i) => (
            <span key={i}>{line}{i < lines.length - 1 && <br />}</span>
          ))}
        </h1>
        <p>{s.hero_text}</p>
        <div><a className="btn" href="#contact">Discuss Your Project</a></div>
      </div>
      <div className="scroll-hint" aria-hidden="true" />
    </section>
  );
}

export function About({ s, principles }) {
  return (
    <section id="about">
      <div className="container about-grid">
        <div className="about-image reveal left" style={bg(s.about_image_url)} role="img" aria-label="Modern residential home interior" />
        <div className="about-copy reveal right">
          <div className="eyebrow">About Landmark</div>
          <h2>{s.about_title}</h2>
          <p>{s.about_text_1}</p>
          <p>{s.about_text_2}</p>
          <div className="stats">
            {principles.map((p) => (
              <div className="stat" key={p.id}><span>{p.title}</span></div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function Companies({ s, companies }) {
  return (
    <section className="services" id="companies">
      <div className="container">
        <div className="section-heading reveal">
          <div className="eyebrow">The Landmark group</div>
          <h2>{s.companies_title}</h2>
          <p>{s.companies_text}</p>
        </div>
        <div className="card-grid">
          {companies.map((c, i) => (
            <article className="card reveal" style={{ '--d': `${i * 0.15}s` }} key={c.id}>
              <div className="number">{String(i + 1).padStart(2, '0')} / GROUP COMPANY</div>
              <h3>{c.name}</h3>
              <p>{c.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Projects({ s, projects }) {
  return (
    <section id="projects">
      <div className="container">
        <div className="section-heading reveal">
          <div className="eyebrow">Selected work</div>
          <h2>{s.projects_title}</h2>
          {s.projects_text && <p>{s.projects_text}</p>}
        </div>
        <div className="project-grid">
          {projects.map((p, i) => (
            <article className="project reveal" style={{ '--d': `${i * 0.15}s` }} key={p.id}>
              <div className="img-wrap">
                {p.image_src && <img src={p.image_src} alt={p.image_alt || p.title} loading="lazy" />}
              </div>
              <div className="project-info">
                <h3>{p.title}</h3>
                <p>{p.category}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
