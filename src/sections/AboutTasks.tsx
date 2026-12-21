import { useState } from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { assetUrl } from '../lib/assetUrl';
import { projects } from '../content/projects';
import { VideoScene } from '../components/VideoScene';

const chapters = [
  { title: 'Логистика', copy: 'Координирую перевозки, контролирую запасы и работаю с сервисными партнёрами.', target: 'career', link: 'Опыт работы' },
  { title: 'Аналитика', copy: 'Сверяю данные, готовлю отчёты и строю прогнозы расхода оборудования.', target: 'skills', link: 'Навыки и технологии' },
  { title: 'Автоматизация', copy: 'Создаю ботов и веб-панели, которые помогают быстрее обрабатывать рабочие данные.', target: 'projects', link: 'Смотреть проекты' },
] as const;

export function AboutTasks() {
  const [chapter, setChapter] = useState(0);
  const item = chapters[chapter];
  const project = chapter === 0 ? null : projects[chapter - 1];

  return <section id="about" className="growth" aria-label="Профессиональное развитие">
    <div className="growth-visual">
      <VideoScene name="professional-growth" className="growth-video"
        label="Кинематографическая сцена профессионального роста"
        playbackEnabled={chapter === 0} />
      {project && <div className="growth-case" key={project.id}>
        <img src={assetUrl('/source-materials/assets/' + project.image)} alt={project.alt} />
      </div>}
    </div>
    <div className="wrap growth-layout">
      <div className="growth-panel glass">
        <p className="eyebrow">Профессиональное развитие</p>
        <div className="growth-copy" key={item.title}>
          <h2>{item.title}</h2>
          <p>{item.copy}</p>
          <a className="story-link" href={'#' + item.target}>{item.link}<ArrowUpRight size={17} /></a>
        </div>
      </div>
      <div className="growth-controls">
        <nav className="glass" aria-label="Направления работы">
          {chapters.map((entry, index) => <button key={entry.title} type="button" onClick={() => setChapter(index)}
            aria-pressed={index === chapter}>{entry.title}</button>)}
        </nav>
        <a href="#career" className="growth-next glass" aria-label="Перейти к разделу опыта"><ArrowDown size={20} /></a>
      </div>
    </div>
  </section>;
}
