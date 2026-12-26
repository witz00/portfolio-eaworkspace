import { useLayoutEffect, useRef } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router';
import Home from './pages/Home';
import CasePage from './pages/CasePage';
import { projects } from './data/projects';

const homeTitle = document.title;
const redirects: Record<string, string> = {
  '/index.html': '/',
  '/dental-care.html': '/dentalcare',
  '/triptap.html': '/triptap',
};

export default function App() {
  const { pathname, hash, search } = useLocation();
  const path = pathname.replace(/\/$/, '') || '/';
  const project = projects.find((item) => item.href === path);

  const previous = useRef(project);
  useLayoutEffect(() => {
    if (redirects[path]) return;
    document.documentElement.classList.toggle('reference-home', !project);
    document.body.className = project ? 'case-page' : 'reference-home';
    document.title = project ? project.name + ' — Эмиль Ахтямкин' : homeTitle;
    const returning = !project && previous.current;
    const target = document.getElementById(
      returning && !hash.startsWith('#project-') ? 'project-' + returning.id : hash.slice(1),
    );
    previous.current = project;
    if (target) target.scrollIntoView({ behavior: 'instant', block: project ? 'start' : 'center' });
    else window.scrollTo({ top: 0, behavior: 'instant' });
  }, [path, project, hash]);

  if (redirects[path]) return <Navigate replace to={redirects[path] + search + hash} />;
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      {projects.map((item) => (
        <Route key={item.id} path={item.href} element={<CasePage key={item.id} project={item} />} />
      ))}
    </Routes>
  );
}
