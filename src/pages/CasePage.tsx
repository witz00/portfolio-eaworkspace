import './CasePage.css';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { projects, type Project } from '../data/projects';
import BranchedMenu from '../components/case/BranchedMenu';
import CaseBlock from '../components/case/CaseBlock';
import { useLightbox } from '../hooks/useLightbox';

export default function CasePage({ project }: { project: Project }) {
  const [open, setOpen] = useState(false);
  const { about, task, process, screens, results } = project.content;
  const sections = [
    { ...about, label: 'О проекте' },
    { ...task, label: 'Задача' },
    ...process.map((section, i) => ({
      ...section,
      label: 'Процесс · ' + String(i + 1).padStart(2, '0'),
    })),
    { ...screens, label: 'Интерфейс' },
    { ...results, label: 'Итоги' },
  ];
  useLightbox();
  useEffect(() => {
    const media = matchMedia('(max-width: 1024px)');
    const close = () => setOpen(false);
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape') close();
    }
    function outside(event: MouseEvent) {
      if (event.target instanceof Element && !event.target.closest('.case-side')) close();
    }
    document.addEventListener('keydown', escape);
    document.addEventListener('click', outside);
    media.addEventListener('change', close);
    return () => {
      document.removeEventListener('keydown', escape);
      document.removeEventListener('click', outside);
      media.removeEventListener('change', close);
    };
  }, []);
  return (
    <div className="container container--case container--bare">
      <div className="case-layout">
        <aside className={open ? 'case-side is-open' : 'case-side'}>
          <div className="case-side-inner">
            <div className="case-side-top">
              <Link className="case-back" to={'/#project-' + project.id}>
                <svg
                  viewBox="0 0 16 16"
                  width="16"
                  height="16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M10 3L5 8l5 5" />
                </svg>
                К кейсам
              </Link>
              <div className="case-side-actions">
                <button
                  className={'nav-burger case-burger' + (open ? ' open' : '')}
                  type="button"
                  aria-label="Разделы кейса"
                  aria-expanded={open}
                  aria-controls="case-toc"
                  onClick={() => setOpen(!open)}
                >
                  <span />
                  <span />
                </button>
              </div>
            </div>
            <div
              className="case-toc"
              id="case-toc"
              onClick={(event) => {
                if (event.target instanceof Element && event.target.closest('a')) setOpen(false);
              }}
            >
              <BranchedMenu sections={sections} />
            </div>
          </div>
          <nav className="case-projects" aria-label="Проекты">
            {projects
              .slice()
              .reverse()
              .map((item) =>
                item === project ? (
                  <span
                    key={item.id}
                    className="case-projects-link case-projects-current"
                    aria-current="page"
                  >
                    {item.name}
                  </span>
                ) : (
                  <Link key={item.id} className="case-projects-link" to={item.href}>
                    {item.name}
                  </Link>
                ),
              )}
          </nav>
        </aside>
        <main className="case-main">
          {sections.map(({ id, title, label, blocks }) => (
            <article key={id} className="case-card" id={id}>
              <p className="case-eyebrow">{label}</p>
              {id === 'about' ? (
                <h1
                  className={
                    project.id === 'triptap' ? 'case-card-title triptap-title' : 'case-card-title'
                  }
                >
                  {title}
                </h1>
              ) : (
                <h2 className="case-card-title">{title}</h2>
              )}
              {blocks.map((block, i) => (
                <CaseBlock key={i} block={block} />
              ))}
            </article>
          ))}
        </main>
      </div>
    </div>
  );
}
