import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
const chapters = [
  { title: 'Логистика', copy: 'Координирую перевозки, контролирую запасы и работаю с сервисными партнёрами.', target: 'career', link: 'Опыт работы' },
  { title: 'Аналитика', copy: 'Сверяю данные, готовлю отчёты и строю прогнозы расхода оборудования.', target: 'skills', link: 'Навыки и технологии' },
  { title: 'Автоматизация', copy: 'Создаю ботов и веб-панели, которые помогают быстрее обрабатывать рабочие данные.', target: 'projects', link: 'Смотреть проекты' },
] as const;

export function AboutTasks() {
  const [chapter, setChapter] = useState(0);
  const item = chapters[chapter];
  return <section id="about" className="growth" aria-label="Профессиональное развитие">
    <div className="wrap growth-layout">
      <h2>Профессиональный путь</h2>
      <div className="growth-panel">
        <h3>{item.title}</h3>
        <div className="growth-copy" key={item.title}>
          <p>{item.copy}</p>
          <a className="story-link" href={'#' + item.target}>{item.link}<ArrowUpRight size={17} /></a>
        </div>
        <div className="growth-controls">
          <nav className="glass" aria-label="Направления работы">
            {chapters.map((entry, index) => <button key={entry.title} type="button" onClick={() => setChapter(index)}
              aria-pressed={index === chapter}>{entry.title}</button>)}
          </nav>
        </div>
      </div>
    </div>
  </section>;
}
