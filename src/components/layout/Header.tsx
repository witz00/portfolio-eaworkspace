import { useEffect, useState } from 'react';
import RubberSegment from '../ui/RubberSegment';
import SpecularButton from '../ui/SpecularButton';

const sections = [
  { id: 'projects', label: 'Кейсы' },
  { id: 'skills', label: 'Навыки' },
  { id: 'experience', label: 'Опыт' },
];

export default function Header() {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const targets = sections.map((section) => document.getElementById(section.id)!);
    function syncSection() {
      const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
      let next = 0;
      targets.forEach((element, index) => {
        const anchorTop = parseFloat(getComputedStyle(element).scrollMarginTop);
        if (element.getBoundingClientRect().top <= anchorTop + 1) next = index;
      });
      setActive(bottom ? targets.length - 1 : next);
    }
    syncSection();
    window.addEventListener('scroll', syncSection, { passive: true });
    window.addEventListener('resize', syncSection);
    return () => {
      window.removeEventListener('scroll', syncSection);
      window.removeEventListener('resize', syncSection);
    };
  }, []);

  return (
    <header className="site-header">
      <a className="signature" href="#home">
        eaworkspace
      </a>
      <RubberSegment items={sections} active={active} onChange={setActive}>
        <a
          href="https://drive.google.com/file/d/1CMZQ_u5sPO5xod8xt8lw0VNC90fhfG8S/view?usp=sharing"
          target="_blank"
          rel="noopener"
        >
          Резюме
        </a>
      </RubberSegment>
      <SpecularButton href="https://t.me/witz00" size="md" radius={13}>
        Telegram
      </SpecularButton>
    </header>
  );
}
