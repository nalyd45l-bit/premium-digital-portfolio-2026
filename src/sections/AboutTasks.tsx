import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { assetUrl } from '../lib/assetUrl';
import { projects } from '../content/projects';

const chapters = [
  { title: 'Логистика', image: '/images/professional-growth-poster.jpg', alt: '', copy: 'Координирую перевозки, контролирую запасы и работаю с сервисными партнёрами.', target: 'career', link: 'Опыт работы' },
  { title: 'Аналитика', image: '/source-materials/assets/' + projects[0].image, alt: projects[0].alt, copy: 'Сверяю данные, готовлю отчёты и строю прогнозы расхода оборудования.', target: 'skills', link: 'Навыки и технологии' },
  { title: 'Автоматизация', image: '/source-materials/assets/' + projects[1].image, alt: projects[1].alt, copy: 'Создаю ботов и веб-панели, которые помогают быстрее обрабатывать рабочие данные.', target: 'projects', link: 'Смотреть проекты' },
] as const;

export function AboutTasks() {
  const section = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const [chapter, setChapter] = useState(0);

  useEffect(() => {
    const node = section.current!;
    const stage = scene.current!;
    const art = Array.from(stage.querySelectorAll<HTMLElement>('.story-art'));
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    const clamp = (n: number) => Math.min(1, Math.max(0, n));
    const smooth = (n: number) => n * n * (3 - 2 * n);
    function draw() {
      frame = 0;
      if (motion.matches) {
        art.forEach(layer => { layer.style.removeProperty('--shot-alpha'); layer.style.removeProperty('--shot-shift'); });
        return;
      }
      const top = parseFloat(getComputedStyle(stage).top) || 0;
      const travel = Math.max(1, node.offsetHeight - stage.offsetHeight);
      const position = clamp((top - node.getBoundingClientRect().top) / travel) * (chapters.length - 1);
      const index = Math.round(position);
      setChapter(index);
      art.forEach((layer, i) => {
        const distance = i - position;
        layer.style.setProperty('--shot-alpha', String(1 - smooth(clamp(Math.abs(distance)))));
        layer.style.setProperty('--shot-shift', distance * 19 + '%');
      });
      stage.style.setProperty('--light-angle', 122 + position * 13 + 'deg');
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(draw); }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { schedule(); window.addEventListener('scroll', schedule, { passive: true }); }
      else window.removeEventListener('scroll', schedule);
    });
    observer.observe(node);
    const resize = new ResizeObserver(schedule);
    resize.observe(node);
    motion.addEventListener('change', schedule);
    draw();
    return () => {
      observer.disconnect();
      resize.disconnect();
      motion.removeEventListener('change', schedule);
      window.removeEventListener('scroll', schedule);
      cancelAnimationFrame(frame);
    };
  }, []);

  const select = (index: number) => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setChapter(index);
      return;
    }
    const node = section.current!;
    const stage = scene.current!;
    const top = parseFloat(getComputedStyle(stage).top) || 0;
    window.scrollTo({
      top: scrollY + node.getBoundingClientRect().top - top + (node.offsetHeight - stage.offsetHeight) * index / (chapters.length - 1),
      behavior: 'smooth',
    });
  };

  return <section ref={section} id="about" className="profile-story" aria-label="Профессиональный профиль Дмитрия Козлова">
    <div ref={scene} className="profile-story-scene">
      <div className="story-images">
        {chapters.map((item, index) => <div key={item.title} className={'story-art story-art-' + index}
          data-active={index === chapter} aria-hidden={index !== chapter}>
          <img src={assetUrl(item.image)} alt={item.alt} loading="lazy" decoding="async" />
        </div>)}
      </div>
      <div className="story-glass" aria-hidden="true" />
      <div className="wrap story-interface">
        <div className="story-heading">
          <span className="eyebrow">Профессиональный профиль</span>
          {chapters.map((item, index) => <div key={item.title} className="story-copy" hidden={chapter !== index}>
            <h2>{item.title === 'Автоматизация' ? <>Авто<wbr />матизация</> : item.title}</h2>
            <p>{item.copy}</p>
            <a href={'#' + item.target} className="story-link">{item.link}<ArrowUpRight size={17} /></a>
          </div>)}
        </div>
        <div className="story-controls">
          <nav aria-label="Направления работы">
            {chapters.map((item,index) => <button key={item.title} type="button" onClick={() => select(index)}
              aria-current={index === chapter ? 'step' : undefined}>{item.title}</button>)}
          </nav>
          <a href="#career" className="story-next" aria-label="Перейти к разделу опыта"><ArrowDown size={20} /></a>
        </div>
      </div>
    </div>
  </section>;
}
