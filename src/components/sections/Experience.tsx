import './Experience.css';
export default function Experience() {
  return (
    <section className="page-section" id="experience">
      <h2 className="section-heading">Опыт</h2>
      <ol className="exp-list">
        <li className="exp-item">
          <img
            className="exp-logo"
            src="images/uprock.webp"
            alt="UPROCK School"
            width="40"
            height="40"
          />
          <div className="exp-body">
            <h3 className="exp-role">UPROCK School. С 0 до Middle+</h3>
            <p className="exp-meta">март 2025 — май 2026 · 1 г 3 м</p>
            <ul className="exp-points">
              <li>Провёл конкурентный анализ и глубинные интервью с ЦА</li>
              <li>Разработал интерактивный Lo-Fi прототип</li>
              <li>Определился с концепцией и спроектировал дизайн приложения</li>
              <li>Разработал дизайн-систему, обеспечив единство стиля</li>
              <li>Подготовил прототип с переходами между экранами</li>
            </ul>
          </div>
        </li>
        <li className="exp-item">
          <img className="exp-logo" src="images/studykvo.webp" alt="Study Kvo" width="40" height="40" />
          <div className="exp-body">
            <h3 className="exp-role">Study Kvo · Дизайнер интерфейсов</h3>
            <p className="exp-meta">апрель — июль 2024 · 4 мес</p>
            <ul className="exp-points">
              <li>
                Спроектировал информационную архитектуру и сократил число шагов до целевого действия
              </li>
              <li>Создал портреты двух прото-персон и адаптировал интерфейс под их потребности</li>
              <li>Подготовил компоненты для дизайн-системы</li>
              <li>Определился с концепцией и спроектировал MVE приложения</li>
              <li>Внедрил систему цветовых токенов для тёмной темы</li>
            </ul>
          </div>
        </li>
      </ol>
    </section>
  );
}
