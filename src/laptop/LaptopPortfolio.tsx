import {useState} from 'react';
import {ArrowUpRight, Mail, Phone, Send, X} from 'lucide-react';
import {projects, type Project} from '../content/projects';
import {profile} from '../content/profile';
import {results, siteCopy} from '../content/site';
import {career} from '../content/career';
import {skillGroups} from '../content/skills';
import {assetUrl} from '../lib/assetUrl';
import {track} from '../lib/analytics';



const labels = {projects:'Проекты',profile:'Профиль',results:'Достижения',career:'Опыт',skills:'Навыки',contacts:'Контакты',video:'Видеознакомство'} as const;
export type PanelPage = keyof typeof labels | 'detail';
const projectImage = (p:Project) => assetUrl('source-materials/assets/'+p.image);
function Records({page}:{page:'results'|'career'|'skills'}) {
  if(page==='results') return <div className="records">{['LIFE PAY','Армада-Авто'].map(company=><section key={company}><h3>{company}</h3>{results.filter(r=>r.company===company).map(r=><article key={r.label}><strong>{r.prefix}{r.value.toLocaleString('ru-RU')}{r.suffix}</strong><b>{r.label}</b><p>{r.description}</p></article>)}<p>{company==='LIFE PAY'?'Разработал ERP-веб-панель и автоматизировал обработку данных.':'Контролирую сроки подачи рапортов. Повысил точность управленческой отчётности и улучшил контроль оборачиваемости запасов.'}</p></section>)}</div>;
  if(page==='career') return <div className="records">{career.map(c=><details key={c.id}><summary><small>{c.period}{c.parallel?' · Параллельная работа':''}</small><b>{c.name}</b></summary><h4>{c.role}</h4><ul>{c.duties.map(d=><li key={d}>{d}</li>)}</ul><p>{c.result}</p></details>)}</div>;
  return <div className="records">{skillGroups.map(group=><details key={group.id}><summary>{group.title}</summary>{group.items.map(skill=><article key={skill.name}><b>{skill.name}</b><p>{skill.description}</p></article>)}</details>)}</div>;
}


export function LaptopPanel({initialPage,index,close}:{initialPage:PanelPage;index:number;close:()=>void}) {
  const [page,setPage]=useState(initialPage);
  const [selected,setSelected]=useState(index);
  const project=projects[selected];
  const fullSite=assetUrl('?view=office');
  return <article className="sheet">
    <button className="close" autoFocus aria-label="Закрыть" onClick={close}><X/></button>
    <h2 id="panel-heading">{page==='detail'?project.title:labels[page]}</h2>
    <nav aria-label="Разделы профиля">{(Object.keys(labels) as Array<keyof typeof labels>).map(key=><button key={key} aria-pressed={page===key} onClick={()=>{setPage(key);track('section_view',{section_id:key})}}>{labels[key]}</button>)}</nav>
    {page==='projects'&&<div className="project-index">{projects.map((item,i)=>
      <button key={item.id} onClick={()=>{
        setSelected(i);
        setPage('detail');
        track('project_open',{project_id:item.id});
      }}><img src={projectImage(item)} alt=""/>{item.title}<ArrowUpRight/></button>
    )}</div>}
    {page==='profile'&&<><h3>{profile.name}</h3><p>{profile.role}</p><p><a className="action" href={assetUrl(siteCopy.resume.url)} download={siteCopy.resume.filename} onClick={()=>track('resume_download')}>{siteCopy.resume.label}</a></p><p><a href={fullSite}>Открыть полную презентацию и офис ↗</a></p><button className="privacy" onClick={()=>{close();window.dispatchEvent(new Event('portfolio:privacy'))}}>Настройки аналитики</button></>}
    {(page==='results'||page==='career'||page==='skills')&&<Records page={page}/>}
      {page==='contacts'&&<><span className="micro">Контакты</span><p>{siteCopy.contact.intro}</p><div className="contact-list"><a href={'tel:'+profile.phone.replace(/[^+\d]/g,'')} onClick={()=>track('contact_click',{contact_type:'phone'})}><Phone/>{profile.phone}</a><a href={'mailto:'+profile.email} onClick={()=>track('contact_click',{contact_type:'email'})}><Mail/>{profile.email}</a><a href={profile.telegram} onClick={()=>track('contact_click',{contact_type:'telegram'})}><Send/>Telegram</a><a href={fullSite+'#contact'}>Предложить работу <ArrowUpRight/></a></div></>}
      {page==='video'&&<><video controls autoPlay playsInline preload="metadata" poster={assetUrl('images/introduction-poster.jpg')} src={assetUrl('videos/introduction.mp4')}/></>}
      {page==='detail'&&<><span className="micro">{project.category} / {project.number}</span><img className="full-img" src={projectImage(project)} alt={project.alt}/>{[['Задача',project.problem],['Моё решение',project.role],['Как работает',project.architecture],['Результат',project.result]].map(([label,body])=><section key={label}><h3>{label}</h3><p>{body}</p></section>)}<p>{project.tags.join(' · ')}</p>{project.url?<a className="action" href={project.url} target="_blank" rel="noreferrer">{project.linkLabel} <ArrowUpRight/></a>:<p>{project.note}</p>}</>}

  </article>;
}
