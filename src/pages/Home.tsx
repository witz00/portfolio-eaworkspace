import './Home.css';
import Header from '../components/layout/Header';
import Hero from '../components/sections/Hero';
import Skills from '../components/sections/Skills';
import Experience from '../components/sections/Experience';
import ProjectCard from '../components/sections/ProjectCard';
import { projects } from '../data/projects';

export default function Home() {
  return (
    <>
      <a className="portfolio-skip" href="#portfolio-main">
        К содержанию
      </a>
      <div className="ref-shell">
        <div id="header-root">
          <Header />
        </div>
        <main className="container" id="portfolio-main" tabIndex={-1}>
          <section className="page-section page-section--hero" id="hero">
            <Hero />
          </section>
          <section className="page-section" id="projects" aria-label="Кейсы">
            <div className="proj-grid">
              {projects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          </section>
          <Skills />
          <Experience />
        </main>
      </div>
    </>
  );
}
