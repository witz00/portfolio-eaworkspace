import './Skills.css';
export default function Skills() {
  return (
    <section className="page-section" id="skills">
      <h2 className="section-heading">Навыки</h2>
      <div className="skill-groups">
        <ul className="skill-tags" aria-label="Проектирование">
          <li className="skill-tag">Мобильный и Веб-дизайн</li>
          <li className="skill-tag">Компоненты</li>
          <li className="skill-tag">Дизайн-система</li>
        </ul>
        <ul className="skill-tags" aria-label="Инструменты">
          <li className="skill-tag">Figma</li>
          <li className="skill-tag">Codex</li>
          <li className="skill-tag">Работа с AI</li>
        </ul>
        <ul className="skill-tags" aria-label="Личные навыки">
          <li className="skill-tag">Внимателен к деталям</li>
          <li className="skill-tag">Коммуникация</li>
        </ul>
      </div>
    </section>
  );
}
