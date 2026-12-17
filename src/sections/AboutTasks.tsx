import { useEffect, useRef } from 'react';
import {BarChart3,CreditCard,Database,Handshake,Settings2,Warehouse} from 'lucide-react';

const tasks=[
  {title:'Сопровождение сервисных партнёров',Icon:Handshake},
  {title:'Качество и сверка данных',Icon:Database},
  {title:'Учёт ККТ, ФН и SIM-карт',Icon:CreditCard},
  {title:'Мониторинг оборудования и складов',Icon:Warehouse},
  {title:'Аналитика и прогнозирование',Icon:BarChart3},
  {title:'Цифровые инструменты и автоматизация',Icon:Settings2},
] as const;

export function AboutTasks(){
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    const node = section.current!;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    function draw() {
      frame = 0;
      const offset = (innerHeight - node.getBoundingClientRect().top) / (innerHeight + node.offsetHeight);
      node.style.setProperty('--wave-shift', (Math.min(1, Math.max(0, offset)) * 116 - 58) + 'px');
    }
    function schedule() { if (!motion.matches && !frame) frame = requestAnimationFrame(draw); }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { schedule(); window.addEventListener('scroll', schedule, { passive:true }); }
      else window.removeEventListener('scroll', schedule);
    });
    observer.observe(node);
    return () => { observer.disconnect(); window.removeEventListener('scroll', schedule); cancelAnimationFrame(frame); };
  }, []);
  return <section ref={section} id="about" className="about-tasks" aria-labelledby="about-title"><div className="wrap"><div className="about-heading"><span className="eyebrow"><span className="tiny-line"/>ПРОФЕССИОНАЛЬНЫЙ ПРОФИЛЬ</span><h2 id="about-title">Обо мне. Человек за проектами.</h2></div><div className="task-lens glass"><div className="task-grid">{tasks.map(({title,Icon})=><article key={title}><span className="task-icon"><Icon size={23} strokeWidth={1.65}/></span><h3>{title}</h3></article>)}</div></div></div></section>}
