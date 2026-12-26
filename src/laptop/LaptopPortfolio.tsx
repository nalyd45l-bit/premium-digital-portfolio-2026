import {useEffect, useRef, useState} from 'react';
import {ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Expand, Mail, Monitor, Phone, Play, Send, X} from 'lucide-react';
import {projects, type Project} from '../content/projects';
import {profile} from '../content/profile';
import {results, siteCopy} from '../content/site';
import {career} from '../content/career';
import {skillGroups} from '../content/skills';
import {assetUrl} from '../lib/assetUrl';
import {track} from '../lib/analytics';
import {CookieConsent} from '../components/CookieConsent';

const pages = {projects:'Проекты',results:'Достижения',career:'Опыт',skills:'Навыки'} as const;
type Page = keyof typeof pages;
type Overlay = 'detail'|'screen'|'contacts'|'video'|null;
const tabs = Object.keys(pages) as Page[];
const portrait = 'source-materials/assets/dmitry-kozlov-cf7163d559.jpg';
const projectImage = (p:Project) => assetUrl('source-materials/assets/'+p.image);
const number = (n:number) => String(n).padStart(2,'0');

function Records({page}:{page:Exclude<Page,'projects'>}) {
  if(page==='results') return <div className="records">{['LIFE PAY','Армада-Авто'].map(company=><section key={company}><h3>{company}</h3>{results.filter(r=>r.company===company).map(r=><article key={r.label}><strong>{r.prefix}{r.value.toLocaleString('ru-RU')}{r.suffix}</strong><b>{r.label}</b><p>{r.description}</p></article>)}<p>{company==='LIFE PAY'?'Разработал ERP-веб-панель и автоматизировал обработку данных.':'Контролирую сроки подачи рапортов. Повысил точность управленческой отчётности и улучшил контроль оборачиваемости запасов.'}</p></section>)}</div>;
  if(page==='career') return <div className="records">{career.map(c=><details key={c.id}><summary><small>{c.period}{c.parallel?' · Параллельная работа':''}</small><b>{c.name}</b></summary><h4>{c.role}</h4><ul>{c.duties.map(d=><li key={d}>{d}</li>)}</ul><p>{c.result}</p></details>)}</div>;
  return <div className="records">{skillGroups.map(group=><details key={group.id}><summary>{group.title}</summary>{group.items.map(skill=><article key={skill.name}><b>{skill.name}</b><p>{skill.description}</p></article>)}</details>)}</div>;
}

export function LaptopPortfolio() {
  const [page,setPage]=useState<Page>('projects');
  const [index,setIndex]=useState(0);
  const [overlay,setOverlay]=useState<Overlay>(null);
  const dialog=useRef<HTMLDialogElement>(null);
  const screen=useRef<HTMLDivElement>(null);
  const work=useRef<HTMLElement>(null);
  const project=projects[index];
  useEffect(()=>{
    if(overlay && !dialog.current?.open)dialog.current?.showModal();
    if(!overlay && dialog.current?.open)dialog.current.close();
  },[overlay]);
  useEffect(()=>{screen.current?.scrollTo(0,0)},[page,index]);
  function select(next:Page, move=false) {
    setPage(next);
    track('section_view',{section_id:next});
    if(move)work.current?.scrollIntoView({block:'start'});
  }
  function detail() {
    track('project_open',{project_id:project.id});
    setOverlay('detail');
  }
  function showProject(i:number) {setIndex(i);select('projects',true)}
  const fullSite=assetUrl('?view=office');
  return <main className="studio">
    <nav className="topline" aria-label="Меню портфолио">
      <a className="slip" href={fullSite}>Мой офис <ArrowUpRight/></a>
      <button className="slip" onClick={()=>select('projects',true)}>Проекты</button>
      <button className="slip" onClick={()=>select('results',true)}>Достижения</button>
      <button className="slip" onClick={()=>setOverlay('contacts')}>Связаться <ArrowUpRight/></button>
    </nav>
    <header className="mast"><h1>{profile.name}</h1><p>Логистика, аналитика и автоматизация</p></header>
    <div className="welcome">
      <img className="host" src={assetUrl('images/office-person.webp')} alt="Дмитрий Козлов"/>
      <div className="welcome-note"><span className="micro">Профессиональное портфолио · 2026</span><p>Разработка цифровых решений</p>
        <button className="glass" onClick={()=>select('projects',true)}>Открыть ноутбук <ArrowDown/></button>
      </div>
      <button className="mini-device" onClick={()=>select('projects',true)} aria-label="Перейти к четырём проектам"><img src={assetUrl('laptop/case.webp')} alt=""/><img src={projectImage(projects[0])} alt=""/></button>
      <button className="badge" onClick={()=>setOverlay('contacts')} aria-label="Бейдж Дмитрия Козлова — открыть контакты">
        <img className="lanyard" src={assetUrl('laptop/badge.webp')} alt=""/>
        <span className="badge-card"><b>ДМИТРИЙ<br/>КОЗЛОВ</b><span>Логист-аналитик</span><img src={assetUrl(portrait)} alt=""/><small>Ульяновск · 2026</small></span>
      </button>
    </div>
    <section className="stage" ref={work} aria-label="Рабочий ноутбук Дмитрия">
      <aside className="brief" aria-live="polite"><span className="micro">Портфолио / 2026</span><h2>{page==='projects'?project.title:pages[page]}</h2><p>{page==='projects'?project.intro:page==='results'?'Результаты моей работы в LIFE PAY и Армада-Авто.':page==='career'?'От контроля грузов до логистической аналитики и разработки.':'Инструменты, которые я применяю в работе.'}</p>
      <button className="glass" onClick={()=>page==='projects'?detail():setOverlay('screen')}>{page==='projects'?'Разобрать проект':'Открыть раздел'} <ArrowUpRight/></button></aside>
      <div className="ticket" aria-hidden="true"><span>Рабочее портфолио</span><strong>{page==='projects'?project.category:pages[page]}</strong><small>{page==='projects'?project.number+' / 04':profile.name}</small></div>
      <div className="device"><img className="shell" alt="" src={assetUrl('laptop/case.webp')} fetchPriority="high"/>
        <div className="display">
          <div className="displaybar"><span><Monitor/> Рабочий стол</span><button aria-label="Развернуть экран" onClick={()=>setOverlay('screen')}><Expand/></button></div>
          <div className="viewport" ref={screen} key={page}>
            {page==='projects'?<button className="screenshot" onClick={()=>setOverlay('screen')} aria-label={'Увеличить изображение: '+project.title}><img key={project.id} src={projectImage(project)} alt={project.alt}/></button>:<Records page={page}/>}
          </div>
          <nav className="dock" aria-label="Разделы ноутбука">{tabs.map(t=><button key={t} aria-pressed={t===page} onClick={()=>select(t)}>{pages[t]}</button>)}</nav>
        </div>
      </div>

    </section>
    <div className="controls">
      <button className="video-link" onClick={()=>setOverlay('video')}><Play/> Видеознакомство</button>
      <div className="pager" aria-label="Переключение проектов">
        <button aria-label="Предыдущий проект" onClick={()=>showProject((index+projects.length-1)%projects.length)}><ArrowLeft/></button>
        <span aria-live="polite">{number(index+1)} / {number(projects.length)}</span>
        <button aria-label="Следующий проект" onClick={()=>showProject((index+1)%projects.length)}><ArrowRight/></button>
      </div>
      <a className="download" href={assetUrl(siteCopy.resume.url)} download={siteCopy.resume.filename} onClick={()=>track('resume_download')}>Резюме PDF <ArrowDown/></a>
    </div>
    <section className="archive"><header><span className="micro">Рабочий архив</span><h2>Все проекты</h2></header>
      <div>{projects.map((p,i)=><button className="entry" key={p.id} onClick={()=>showProject(i)}><span>{p.number}</span><img loading="lazy" src={projectImage(p)} alt=""/><b>{p.title}</b><small>{p.category}</small><ArrowUpRight/></button>)}</div>
    </section>
    <footer><span>{profile.name} · 2026</span><button onClick={()=>window.dispatchEvent(new Event('portfolio:privacy'))}>Настройки аналитики</button></footer>
    <dialog aria-label={overlay==='contacts'?'Контакты':overlay==='video'?'Видеознакомство':page==='projects'?project.title:pages[page]} ref={dialog} onClose={()=>setOverlay(null)} onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}><div className="sheet"><button className="close" autoFocus aria-label="Закрыть" onClick={()=>dialog.current?.close()}><X/></button>
      {overlay==='contacts'&&<><span className="micro">Контакты</span><h2>{profile.name}</h2><p>{siteCopy.contact.intro}</p><div className="contact-list"><a href={'tel:'+profile.phone.replace(/[^+\d]/g,'')} onClick={()=>track('contact_click',{contact_type:'phone'})}><Phone/>{profile.phone}</a><a href={'mailto:'+profile.email} onClick={()=>track('contact_click',{contact_type:'email'})}><Mail/>{profile.email}</a><a href={profile.telegram} onClick={()=>track('contact_click',{contact_type:'telegram'})}><Send/>Telegram</a><a href={fullSite+'#contact'}>Предложить работу <ArrowUpRight/></a></div></>}
      {overlay==='video'&&<><h2>Видеознакомство</h2><video controls autoPlay playsInline preload="metadata" poster={assetUrl('images/introduction-poster.jpg')} src={assetUrl('videos/introduction.mp4')}/></>}
      {overlay==='screen'&&<><h2>{page==='projects'?project.title:pages[page]}</h2>{page==='projects'?<><img className="full-img" alt={project.alt} src={projectImage(project)}/><button className="action" onClick={detail}>Разобрать проект <ArrowRight/></button></>:<Records page={page}/>}</>}
      {overlay==='detail'&&<><span className="micro">{project.category} / {project.number}</span><h2>{project.title}</h2><img className="full-img" src={projectImage(project)} alt={project.alt}/>{[['Задача',project.problem],['Моё решение',project.role],['Как работает',project.architecture],['Результат',project.result]].map(([label,body])=><section key={label}><h3>{label}</h3><p>{body}</p></section>)}<p>{project.tags.join(' · ')}</p>{project.url?<a className="action" href={project.url} target="_blank" rel="noreferrer">{project.linkLabel} <ArrowUpRight/></a>:<p>{project.note}</p>}</>}
    </div></dialog><CookieConsent/>
  </main>;
}
