import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import ReactMarkdown from 'react-markdown';
import raw from 'raw.macro';
import { Helmet, HelmetProvider } from 'react-helmet-async';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFileLines } from '@fortawesome/free-solid-svg-icons/faFileLines';
import { faMoon } from '@fortawesome/free-solid-svg-icons/faMoon';
import { faSun } from '@fortawesome/free-solid-svg-icons/faSun';

import publications from '../data/publications';
import social from '../data/contact';
import '../static/css/academic.scss';

const { PUBLIC_URL } = process.env;
const ME = 'Chunwei Xing';
const LazyMedia = ({ children, style }) => {
  const mediaRef = React.useRef(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const node = mediaRef.current;
    if (!node || !('IntersectionObserver' in window)) {
      setNear(true);
      return undefined;
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setNear(true);
        observer.disconnect();
      }
    }, { rootMargin: '400px 0px' });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return <div ref={mediaRef} className="pub__media" style={style}>{near && children}</div>;
};
LazyMedia.propTypes = { children: PropTypes.node.isRequired, style: PropTypes.shape({ backgroundImage: PropTypes.string, backgroundSize: PropTypes.string, backgroundPosition: PropTypes.string }).isRequired };

// ---- Intro comes from the shared about.md ----
const markdown = raw('../data/about.md');

const sectionBetween = (start, end) => {
  const afterStart = markdown.split(`# ${start}`)[1] || '';
  return afterStart.split(`# ${end}`)[0].trim();
};

const introMd = sectionBetween('Intro', 'News');

// ---- Curated academic news (reverse chronological; edit here) ----
const newsItems = [
  { date: 'Dec 2026', text: 'A paper was accepted to ICLR 2027.' },
  { date: 'Nov 2026', text: 'Won Best Paper at the CoRL 2026 Sim-to-Real-to-Field Workshop.' },
  { date: 'Aug 2024', text: 'Started the PhD program in ESE at University of Pennsylvania.' },
  { date: 'Nov 2023', text: 'Graduated from ETH Zürich with a M.S. in Robotics, Systems and Control.' },
  { date: 'Oct 2023', text: 'Joined RPG, University of Zurich, as a Research Assistant.' },
  { date: 'Jul 2023', text: 'Master thesis at RPG received the highest score.' },
  { date: 'Sep 2020', text: 'Started the M.S. in Robotics, Systems and Control at ETH Zürich.' },
];

// strip <p> wrapping so inline markdown sits on one line
const inlineRenderers = { paragraph: ({ children }) => <>{children}</> };

// bold the author's own name in a publication's author list.
// keys use the running character offset, which is unique per node.
const highlightMe = (authors) => {
  const nodes = [];
  let offset = 0;
  authors.split(ME).forEach((part, idx) => {
    if (idx > 0) {
      nodes.push(<span className="me" key={`me-${offset}`}>{ME}</span>);
      offset += ME.length;
    }
    nodes.push(<React.Fragment key={`p-${offset}`}>{part}</React.Fragment>);
    offset += part.length;
  });
  return nodes;
};

const pubLink = (href, label) => (href ? <a href={href}>{label}</a> : null);

const getInitialTheme = () => {
  if (typeof window === 'undefined') return 'light';
  const saved = window.localStorage.getItem('academic-theme');
  if (saved === 'light' || saved === 'dark') return saved;
  const prefersDark = window.matchMedia
    && window.matchMedia('(prefers-color-scheme: dark)').matches;
  return prefersDark ? 'dark' : 'light';
};

const Academic = () => {
  const [theme, setTheme] = useState(getInitialTheme);
  const [showAllNews, setShowAllNews] = useState(false);

  useEffect(() => {
    window.localStorage.setItem('academic-theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));

  return (
    <HelmetProvider>
      <Helmet>
        <title>Chunwei Xing</title>
        <meta name="description" content="Chunwei Xing — PhD student, University of Pennsylvania." />
      </Helmet>

      <main className="academic" data-theme={theme}>
        <button
          type="button"
          className="theme-toggle"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          <FontAwesomeIcon icon={theme === 'dark' ? faSun : faMoon} />
        </button>
        {/* ---------------- Header ---------------- */}
        <header className="intro">
          <div className="intro__photo">
            <img src={`${PUBLIC_URL}/images/Chunwei_Xing.png`} alt="Chunwei Xing" />
          </div>
          <h1 className="intro__name" data-testid="heading">Chunwei Xing</h1>
          <p className="intro__role">
            PhD Student · Electrical &amp; Systems Engineering · University of Pennsylvania
          </p>
          <nav className="links">
            {social.map((s) => (
              <a key={s.label || s.link} href={s.link} target="_blank" rel="noreferrer">
                <FontAwesomeIcon icon={s.icon} />
                {s.label}
              </a>
            ))}
            <a href={`${PUBLIC_URL}/sources/cv_chunwei_xing.pdf`} target="_blank" rel="noreferrer">
              <FontAwesomeIcon icon={faFileLines} />
              CV
            </a>
          </nav>
          <div className="intro__bio">
            <ReactMarkdown source={introMd} escapeHtml={false} />
          </div>
        </header>

        {/* ---------------- News ---------------- */}
        <section className="section">
          <h2 className="section__title">News</h2>
          <div className="news">
            <ul>
              {(showAllNews ? newsItems : newsItems.slice(0, 4)).map((n) => (
                <li key={n.date + n.text.slice(0, 16)}>
                  <span className="news__date">{n.date}</span>
                  <span className="news__text">
                    <ReactMarkdown source={n.text} escapeHtml={false} renderers={inlineRenderers} />
                  </span>
                </li>
              ))}
            </ul>
            {newsItems.length > 4 && <button type="button" className="news__toggle" onClick={() => setShowAllNews(!showAllNews)} aria-expanded={showAllNews}>{showAllNews ? 'Show less' : 'Show more'}</button>}
          </div>
        </section>

        {/* ---------------- Publications ---------------- */}
        <section className="section">
          <h2 className="section__title">Publications</h2>
          {publications.map((p) => (
            <article className={p.featured ? 'pub pub--featured' : 'pub'} key={p.title}>
              {(p.image || p.preview_video) && (
                <LazyMedia style={{ backgroundImage: p.poster ? `url(${PUBLIC_URL}${p.poster})` : undefined, backgroundSize: 'cover', backgroundPosition: 'top' }}>
                  {p.preview_video ? <video src={`${PUBLIC_URL}${p.preview_video}`} autoPlay muted loop playsInline aria-label={p.title} /> : <img src={`${PUBLIC_URL}${p.image}`} alt={p.title} />}
                </LazyMedia>
              )}
              <div className="pub__body">
                <p className="pub__title">
                  {p.title_link ? <a href={p.title_link}>{p.title}</a> : p.title}
                </p>
                <p className="pub__authors">{highlightMe(p.author)}</p>
                <p className="pub__venue">{p.journal} {p.date}</p>
                {p.comments && <p className="pub__takeaway">{p.comments}</p>}
                {p.takeaway && <p className="pub__takeaway">{p.takeaway}</p>}
                <p className="pub__links">
                  {pubLink(p.title_link, 'Paper')}
                  {pubLink(p.video_link, 'Video')}
                  {pubLink(p.code_link, 'Code')}
                  {pubLink(p.slides_link, 'Slides')}
                </p>
              </div>
            </article>
          ))}
        </section>
        <section className="section">
          <h2 className="section__title">Teaching &amp; Service</h2>
          <ul className="compact-list">
            <li>Teaching Assistant, University of Pennsylvania: <a href="https://jirl-upenn.github.io/ESE3990_RL_Fall_26/">ESE 3990</a> (Fall 2026; guest lecture: Meta-Learning) and <a href="https://antonilo.github.io/physical_intelligence_fl25/">ESE 6510</a> (Fall 2025; guest lecture: Generative Models).</li>
            <li>Reviewer: ICRA 2026, ICRA 2027, CoRL 2026, CoRL 2026 Workshop.</li>
          </ul>
        </section>
      </main>
    </HelmetProvider>
  );
};

export default Academic;
