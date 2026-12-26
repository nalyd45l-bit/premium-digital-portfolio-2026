import { ArrowUpRight, BriefcaseBusiness, Mail, Phone } from 'lucide-react';
import { career } from '../content/career';
import { capabilities } from '../content/capabilities';
import { profile } from '../content/profile';
import { projects } from '../content/projects';
import { results } from '../content/site';
import { assetUrl } from '../lib/assetUrl';
import type { OfficeZone } from './zones';

export function OfficeContent({ zone, goTo }: { zone: OfficeZone; goTo: (id: string) => void }) {
  if (zone === 'contact') {
    const phone = profile.phone.replace(/[^+\d]/g, '');
    const jobEmail = `mailto:${profile.email}?subject=${encodeURIComponent('Предложение о работе для Дмитрия Козлова')}`;
    return <div className="office-contact">
      <a href={'tel:' + phone}><Phone size={19} /> Позвонить</a>
      <a href={'mailto:' + profile.email}><Mail size={19} /> Написать</a>
      <a href={jobEmail}><BriefcaseBusiness size={19} /> Предложить работу</a>
      <button onClick={() => goTo('contact')}>Все способы связи <ArrowUpRight size={16} /></button>
    </div>;
  }
  if (zone === 'career') return <div className="office-items">
    {career.map(entry => <details key={entry.id}>
      <summary>
        {entry.logo && <img className="office-company" src={assetUrl(entry.logo)} alt="" />}
        <span><strong>{entry.name}</strong><small>{entry.period}{entry.parallel && ' · Параллельная работа'}</small></span>
      </summary>
      <p>{entry.role}</p>
      <ul>{entry.duties.map(duty => <li key={duty}>{duty}</li>)}</ul>
      <p>{entry.result}</p>
    </details>)}
  </div>;
  if (zone === 'skills') return <div className="office-items">
    {Object.values(capabilities).map(item => <details key={item.title}>
      <summary><strong>{item.title}</strong></summary>
      <p>{item.description}</p>
      <ul>{item.tasks.map(task => <li key={task}>{task}</li>)}</ul>
    </details>)}
    <button className="office-section-link" onClick={() => goTo('skills')}>Все инструменты <ArrowUpRight size={16} /></button>
  </div>;
  if (zone === 'projects') return <div className="office-items">
    {projects.map(project => <details key={project.id}>
      <summary><strong>{project.title}</strong></summary>
      <img className="office-project-image" src={assetUrl('/source-materials/assets/' + project.image)} alt={project.alt} loading="lazy" />
      <p>{project.intro}</p>
      <p><strong>Задача</strong> {project.problem}</p>
      <p><strong>Мой вклад</strong> {project.role}</p>
      <p>{project.tags.join(' · ')}</p>
      <p><strong>Результат</strong> {project.result}</p>
      {project.url && <a className="office-section-link" href={project.url} target="_blank" rel="noreferrer">{project.linkLabel} <ArrowUpRight size={16} /></a>}
    </details>)}
  </div>;
  return <div className="office-items">
    {results.map(item => <details key={item.label}>
      <summary><span><strong>{item.prefix}{item.value.toLocaleString('ru-RU')}{item.suffix} {item.label}</strong><small>{item.company}</small></span></summary>
      <p>{item.description}</p>
    </details>)}
  </div>;
}
