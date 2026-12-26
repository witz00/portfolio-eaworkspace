import { Link } from 'react-router';

import type { Project } from '../../data/projects';
import './ProjectCard.css';

export default function ProjectCard({ project }: { project: Project }) {
  const { id, name, href, image } = project;
  return (
    <article id={'project-' + id} className="project-card">
      <Link to={href} className="project-image" aria-label={'Открыть кейс ' + name}>
        <img src={image} alt="" width="1254" height="1254" />
      </Link>
      <div className="project-info">
        <h2>
          <Link to={href}>{name}</Link>
        </h2>
      </div>
    </article>
  );
}
