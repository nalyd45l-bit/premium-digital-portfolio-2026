import { useCallback, useEffect, useRef, useState } from 'react';
import { BriefcaseBusiness, CarFront, ChevronDown, Pause, Play } from 'lucide-react';

import { career, type CareerEntry } from '../content/career';
import { assetUrl } from '../lib/assetUrl';

const stages = [...career.filter(entry => !entry.parallel).map(entry => [entry]), career.filter(entry => entry.parallel)];
const stageDates = ['2019', '2020', '02.23', '09.23', '2025'];
const clamp = (n: number) => Math.min(1, Math.max(0, n));

function CareerRow({ entry }: { entry: CareerEntry }) {
  const Icon = entry.id === 'armada' ? CarFront : BriefcaseBusiness;
  return <details className="career-row">
    <summary>
      <span className={'company-mark mark-' + entry.id} aria-hidden="true">
        {entry.logo ? <img src={assetUrl(entry.logo)} alt="" /> : <Icon size={22} />}
      </span>
      <span className="role-copy"><small>{entry.period}</small><strong>{entry.name}</strong><span>{entry.role}</span></span>
      <ChevronDown className="disclosure" size={18} />
    </summary>
    <div className="career-body">
      <ul>{entry.duties.map(duty => <li key={duty}>{duty}</li>)}</ul>
      <p>{entry.result}</p>
      <div className="skill-tags">{entry.skills.map(skill => <span key={skill}>{skill}</span>)}</div>
    </div>
  </details>;
}

export function Career({profile, toggleProfile}: {profile: boolean; toggleProfile: () => void}) {
  const section = useRef<HTMLElement>(null);
  const exhibit = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const [progress, setProgress] = useState(0);
  const [auto, setAuto] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const active = Math.round(progress * (stages.length - 1));
  const activeGroup = stages[active];

  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => { setReduceMotion(media.matches); setAuto(false); };
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);

  const readingLine = useCallback(() => {
    const panel = exhibit.current!;
    const sticky = getComputedStyle(panel).position === 'sticky';
    if (window.innerWidth <= 760 && sticky) return parseFloat(getComputedStyle(panel).top) + panel.offsetHeight + 20;
    return window.innerHeight * (window.innerWidth > 760 ? .46 : .34);
  }, []);

  useEffect(() => {
    const rows = Array.from(list.current!.children) as HTMLElement[];
    let frame = 0;
    function update() {
      frame = 0;
      const line = readingLine();
      const anchors = rows.map(row => row.getBoundingClientRect().top + 8);
      // Keep reading rows below the transparent sticky sculpture on phones.
      if (window.innerWidth <= 760) {
        const overlap = Math.max(0, exhibit.current!.getBoundingClientRect().bottom - list.current!.getBoundingClientRect().top);
        list.current!.style.setProperty('--exhibit-overlap', overlap + 'px');
      }
      const i = anchors.findIndex(y => y > line) - 1;
      if (line < anchors[0]) { setProgress(0); return; }
      if (i < 0) { setProgress(1); return; }
      const fraction = clamp((line - anchors[i]) / Math.max(1, anchors[i+1] - anchors[i]));
      setProgress((i + fraction) / (rows.length - 1));
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(update); }
    const observer = new ResizeObserver(schedule);
    observer.observe(list.current!);
    observer.observe(exhibit.current!);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    update();
    return () => { observer.disconnect(); cancelAnimationFrame(frame); window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule); };
  }, [readingLine]);

  const go = useCallback((index: number) => {
    const row = list.current?.children[index];
    if (!row) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: window.scrollY + row.getBoundingClientRect().top - readingLine() + 8, behavior: reduce ? 'instant' : 'smooth' });
  }, [readingLine]);

  useEffect(() => {
    if (!auto) return;
    const stop = () => setAuto(false);
    const timer = window.setTimeout(() => { if (active < stages.length - 1) go(active + 1); else stop(); }, 4200);
    const visible = new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) stop(); });
    visible.observe(section.current!);
    window.addEventListener('wheel', stop, { passive: true });
    window.addEventListener('touchmove', stop, { passive: true });
    const key = (event: KeyboardEvent) => { if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'End', 'Home'].includes(event.key)) stop(); };
    window.addEventListener('keydown', key);
    document.addEventListener('visibilitychange', stop);
    return () => {
      clearTimeout(timer); visible.disconnect(); window.removeEventListener('wheel', stop);
      window.removeEventListener('touchmove', stop); window.removeEventListener('keydown', key);
      document.removeEventListener('visibilitychange', stop);
    };
  }, [auto, active, go]);

  return <section id="career" className="page-section" ref={section}>
    <div className="wrap">
      
      <div className="career-layout">
        <div className="career-exhibit glass" ref={exhibit}>
          <h2>Опыт работы</h2>
          <p>Координирую перевозки, анализирую запасы и автоматизирую работу с партнёрами.</p>
          <button className="profile-toggle" aria-expanded={profile} onClick={toggleProfile}>{profile ? 'Скрыть профиль' : 'Посмотреть профиль'} <ChevronDown size={15}/></button>
          <details className="career-controls"><summary>Этапы карьеры <ChevronDown size={15}/></summary>
          <div className="exhibit-caption" hidden={reduceMotion}><span>{activeGroup[0].start.slice(0,4)}</span>
            <button type="button" className="play-control" aria-pressed={auto} onClick={() => { if (!auto && active === stages.length-1) go(0); setAuto(!auto); }}>
              {auto ? <Pause size={15} /> : <Play size={15} />} {auto ? 'Пауза' : 'Автопоказ'}
            </button>
          </div>

          <nav className="stage-nav" aria-label="Перейти к этапу карьеры">{stages.map((group,i) =>
            <button key={group[0].id} type="button" aria-current={active === i ? 'step' : undefined}
              aria-label={group.map(entry => entry.name).join(' и ') + ', ' + group[0].period}
              onClick={() => { setAuto(false); go(i); }}>{stageDates[i]}</button>)}</nav></details>
        </div>
        <ol className="career-list" ref={list}>{stages.map((group,i) =>
          <li key={group[0].id} className={'career-stop' + (i === active ? ' is-active' : '')}>
            <div hidden={group.length === 1} className="career-marker"><span />{group.length > 1 ? 'С 2025 · Параллельные направления' : group[0].start.slice(0,4)}</div>
            <div className="career-card glass">{group.map(entry => <CareerRow key={entry.id} entry={entry} />)}</div>
          </li>)}</ol>
      </div>
    </div>
  </section>;
}
