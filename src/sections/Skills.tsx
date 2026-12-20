import { useRef, useState } from 'react';
import { ArrowUpRight, ChevronDown, X } from 'lucide-react';
import { TechnologyMark } from '../components/TechnologyMark';
import { capabilities, technologyContexts } from '../content/capabilities';
import { skillGroups, type Technology } from '../content/skills';

const highlights = [
  ['Excel', 'Анализ данных и отчётность'],
  ['Google Sheets', 'Сверка реестров и заявок'],
  ['Python', 'Боты и автоматизация проверок'],
].map(([name, text]) => ({
  tool: skillGroups.flatMap(group => group.items).find(item => item.name === name)!,
  text,
}));

export function Skills() {
  const [groupId, setGroupId] = useState('analytics');
  const [selected, setSelected] = useState<Technology | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const group = skillGroups.find(item => item.id === groupId)!;
  const capability = capabilities[groupId];

  const open = (item: Technology) => {
    setSelected(item);
    dialog.current?.showModal();
  };
  return <section id="skills" className="page-section">
    <div className="wrap">
      <header className="section-heading"><span className="eyebrow">Инструменты</span><h2>Навыки и технологии</h2></header>
      <div className="featured-tools">
        {highlights.map(({tool, text}) => <button key={tool.name} className="featured-tool" onClick={() => open(tool)} aria-haspopup="dialog">
          <TechnologyMark technology={tool} /><span><strong>{tool.name}</strong><small>{text}</small></span>
        </button>)}
      </div>
      <details className="skill-library"><summary>Все инструменты <ChevronDown size={16}/></summary>
      <div className="capability-shell glass">
        <nav className="capability-categories" aria-label="Направления навыков">
          {skillGroups.map(item => <button key={item.id} type="button" aria-pressed={groupId === item.id}
            onClick={() => setGroupId(item.id)}>{item.title}<span>{item.items.length}</span></button>)}
        </nav>
        <label className="category-select">Направление
          <span><select value={groupId} onChange={event => setGroupId(event.target.value)}>{skillGroups.map(item =>
            <option value={item.id} key={item.id}>{item.title}</option>)}</select><ChevronDown size={18} /></span>
        </label>
        <div className="capability-tools">
          <h3>{capability.title}</h3><p>{capability.description}</p>
          <div className="tool-grid">{group.items.map(item => <button className="tool-button" key={item.name} type="button"
            aria-haspopup="dialog" onClick={() => open(item)}><TechnologyMark technology={item}/><span>{item.name}</span><ArrowUpRight size={14}/></button>)}</div>
          <details className="examples"><summary>Задачи из практики <ChevronDown size={16}/></summary><ul>{capability.tasks.map(task => <li key={task}>{task}</li>)}</ul></details>
        </div>
      </div>
      </details>
    </div>
    <dialog className="tool-dialog" ref={dialog} aria-labelledby="tool-name" onClose={() => setSelected(null)}
      onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      {selected && <article>
        <div className="dialog-top"><TechnologyMark technology={selected}/><button className="icon-button" autoFocus aria-label="Закрыть описание" onClick={() => dialog.current?.close()}><X/></button></div>
        <h2 id="tool-name">{selected.name}</h2><p>{selected.description}</p>
        <div className="tool-context"><span className="eyebrow">Где применяю</span><p>{technologyContexts[selected.name] || capability.proof}</p></div>
      </article>}
    </dialog>
  </section>;
}
