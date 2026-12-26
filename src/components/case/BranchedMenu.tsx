import { useLayoutEffect, useState } from 'react';
import type { Anchor, Section } from '../../data/caseTypes';
import './BranchedMenu.css';

const rowHeight = 36;
const rowY = (index: number) => 6 + (index + 0.5) * rowHeight;

export default function BranchedMenu({ sections }: { sections: (Section & Anchor)[] }) {
  const groups = [
    { id: 'overview', title: 'Проект', links: sections.slice(0, 2) },
    ...sections.slice(2, -2).map((section) => ({
      id: section.id,
      title: section.label,
      links: section.blocks.flatMap((block) => block.anchor ?? []),
    })),
    { id: 'result', title: 'Результат', links: sections.slice(-2) },
  ];
  const [active, setActive] = useState('about');
  const [open, setOpen] = useState<Record<string, boolean>>({ overview: true, result: true });

  useLayoutEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('.case-main [id]'));
    function sync() {
      const bottom = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 1;
      const readingLine = Math.max(110, innerHeight * 0.3) + 1;
      const current = sections
        .filter((section) => section.getBoundingClientRect().top <= readingLine)
        .pop();
      setActive(bottom ? 'results' : (current?.id ?? 'about'));
    }
    sync();
    const observer = new ResizeObserver(sync);
    sections.forEach((section) => observer.observe(section));
    window.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
    };
  }, []);

  const current = groups.find(
    (group) => group.id === active || group.links.some((link) => link.id === active),
  )?.id;
  useLayoutEffect(() => {
    if (current)
      setOpen((previous) => (previous[current] ? previous : { ...previous, [current]: true }));
  }, [current]);

  return (
    <nav className="branched-menu" aria-label="Разделы кейса">
      {groups.map(({ id: groupId, title, links }) => {
        if (!links.length)
          return (
            <a key={groupId} className="branched-menu__head" href={'#' + groupId}>
              {title}
            </a>
          );
        const height = 12 + links.length * rowHeight;
        const target = 'branch-' + groupId;
        return (
          <div
            className="branched-menu__section"
            key={groupId}
            data-open={!!open[groupId] ? '' : undefined}
          >
            <button
              type="button"
              className="branched-menu__head"
              aria-expanded={!!open[groupId]}
              data-active={current === groupId ? '' : undefined}
              aria-controls={target}
              onClick={() => setOpen((previous) => ({ ...previous, [groupId]: !previous[groupId] }))}
            >
              {title}
              <svg className="branched-menu__chevron" width="16" height="16" aria-hidden="true">
                <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </button>
            <div className="branched-menu__body" id={target} inert={!open[groupId]}>
              <div className="branched-menu__fold">
                <div className="branched-menu__tree" style={{ height }}>
                  <svg className="branched-menu__lines" width="40" height={height} aria-hidden="true">
                    <path className="branched-menu__base" d={`M14 0 V${rowY(links.length - 1) - 10}`} />
                    {links.map(({ id }, i) => (
                      <path
                        key={id}
                        className="branched-menu__base"
                        d={`M14 ${rowY(i) - 10} a10 10 0 0 0 10 10 H32`}
                      />
                    ))}
                    {links.map(({ id }, i) => (
                      <path
                        key={id}
                        className="branched-menu__reach"
                        pathLength="1"
                        strokeDasharray="1"
                        strokeDashoffset={active === id ? 0 : 1}
                        d={`M14 0 V${rowY(i) - 10} a10 10 0 0 0 10 10 H32`}
                      />
                    ))}
                  </svg>
                  {links.map(({ id, label }) => (
                    <a
                      key={id}
                      className="branched-menu__item"
                      href={'#' + id}
                      aria-current={active === id ? 'location' : undefined}
                      data-active={active === id ? '' : undefined}
                    >
                      {label}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </nav>
  );
}
