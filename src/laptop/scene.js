// Scene layout, camera timing, badge motion and case transitions from the supplied HTML.
import {assetUrl} from '../lib/assetUrl';
import {projects} from '../content/projects';
import {track} from '../lib/analytics';

export function startScene(openPanel){
document.documentElement.classList.add('js');
const A = Object.fromEntries(Object.entries({plate:'scene.webp',casePlate:'case.webp',cut:'subject.webp',badge:'badge.webp',trans:'dive.mp4'}).map(([key,file])=>[key,assetUrl('laptop/'+file)]));
const shortTitle = {piot:'ТС ПИОТ',fn:'ПРОВЕРКА ФН',erp:'LIFE PAY ERP',intake:'ЗАЯВКИ'};
const CASES = projects.map(p=>({title:shortTitle[p.id],r:[p.category,p.tags.slice(0,2).join(' / '),p.number+' / 04'],k:p.title,d:p.intro,image:assetUrl('source-materials/assets/'+p.image),alt:p.alt}));
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = id => document.getElementById(id);
const frame=$('frame'), trans=$('trans'), screen=$('screen'), caseplate=$('caseplate'), cut=$('cut'), body=document.body;

/* assets */
$('plate').src = A.plate; cut.src = A.cut; caseplate.src = A.casePlate; $('badgeImg').src = A.badge;
document.querySelector('.card .ph').style.backgroundImage = 'url("' + assetUrl('source-materials/assets/dmitry-kozlov-cf7163d559.jpg') + '")';
// mobile badge = clone of the frame badge
const mb = $('badge').cloneNode(true); mb.id=''; mb.classList.remove('pre'); mb.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));
$('mbadge').appendChild(mb);

// The original camera move is a silent H.264 clip. Keep playback on the native video element.
if (!RM) trans.src = A.trans;
const slides = CASES.map(c=>{
  const image=document.createElement('img');
  image.src=c.image;
  image.alt=c.alt;
  screen.insertBefore(image,$('flash'));
  return image;
});

/* ---------- frame fitting ---------- */
let mode='hero';
const isMobile = () => innerWidth <= 820;
function pose(m){
  const W=innerWidth,H=innerHeight;
  if(!isMobile()){
    const cover=Math.max(W/1440,H/810), u=Math.min(W/1440,H/900);
    if(m==='hero') return {s:cover, x:(W-1440*cover)/2, y:0};
    // case: the whole laptop (top 79 → base 762) must fit between the nav and the bottom edge
    const top=66*u, fit=Math.min((H-top-28*u)/(762-79),W/1440);
    if(fit>=cover){ const s=cover; return {s, x:(W-1440*s)/2, y:Math.min(0, Math.max(H-810*s, top-79*s))}; }
    return {s:fit, x:(W-1440*fit)/2, y:Math.max(top-79*fit,(H-810*fit)/2)};
  }
  if(m==='hero'){
    const s=Math.min(W/650,(H*0.62)/810), x=W/2-805*s, y=H-790*s;
    return {s,x,y};
  }
  // laptop sits at the bottom, just above the arrows; ticket + description own the top
  const navH = H*0.022 + 42 + 22;
  if(H<=520) {
    const s=Math.min(W*.38/905, (H-navH-58)/683);
    return {s,x:W*.48-720*s,y:H-navH-762*s};
  }
  const uiBottom = 62 + ($('ticket').offsetHeight||150) + 18 + Math.max(60, $('desc').offsetHeight) + 14;
  const s=Math.min((W-28)/905, Math.max(0.2,(H-navH-uiBottom)/(762-95))), x=W/2-720*s, y=H-navH-762*s;
  return {s,x,y};
}
function place(m){ const p=pose(m); frame.style.transform=`translate(${p.x}px,${p.y}px) scale(${p.s})`; if(m==='hero') fitHero(p);
  frame.classList.toggle('m-case', m==='case'); $('stage').classList.toggle('m-case', m==='case');
  if(isMobile()){ const r=document.documentElement.style; r.setProperty('--mbs', ($('mbadge').clientWidth/582)||.18); r.setProperty('--th', $('ticket').offsetHeight+'px'); } }
function fitHero(p){ if(isMobile()) return; const vl=Math.max(0,-p.x/p.s), vr=Math.min(1440,(innerWidth-p.x)/p.s), pad=18/p.s;
  const wm=$('wm'); wm.style.left=(vl+pad*.6)+'px'; wm.style.width=(vr-vl-pad*1.2)+'px';
  const bl=Math.min(986, vr-pad-417); $('badge').style.left=bl+'px';
  // keep the whole card visible with a gap below it (card bottom ≈ 935 in badge units)
  const vb=Math.min(810,(innerHeight-p.y)/p.s); $('badge').style.top=Math.min(-165, vb-56/p.s-935)+'px';
  $('script').style.left=(vl+pad+70)+'px'; }
function setUnit(){ if(!isMobile()) document.documentElement.style.setProperty('--n', Math.min(innerWidth/1440, innerHeight/900)+'px'); else document.documentElement.style.removeProperty('--n'); frame.classList.toggle('m-fade', isMobile()); frame.classList.toggle('d-fade', !isMobile()); }
addEventListener('resize',()=>{ setUnit(); frame.classList.remove('glide'); place(mode==='case'||body.classList.contains('busy')?'case':'hero'); });
setUnit(); place('hero');

/* ---------- entrance (runs once) ---------- */
const ease='cubic-bezier(.2,.8,.2,1)';
function entrance(){
  if(body.dataset.in) return; body.dataset.in=1;
  const show = el => el.classList.remove('pre');
  const pre = [...document.querySelectorAll('.pre')];
  if(RM){ pre.forEach(show); return; }
  const anim=(el,kf,o)=>{ show(el); return el.animate(kf,Object.assign({fill:'both',easing:ease},o)); };
  ['navStudio','navWork','navContacts','navDiscuss'].forEach((id,i)=>anim($(id),[{opacity:0,transform:'translateY(-40px) rotate(-4deg)'},{opacity:1,transform:'none'}],{duration:700,delay:120+i*80,easing:'cubic-bezier(.3,1.5,.5,1)'}));
  [$('wm'),$('mwm')].forEach(el=>anim(el,[{opacity:0,transform:'translateY(60px)',clipPath:'inset(100% 0 0 0)'},{opacity:1,transform:'none',clipPath:'inset(0 0 0 0)'}],{duration:1100,delay:260}));
  [$('script'),$('mscript')].forEach(el=>anim(el,[{opacity:0,clipPath:'inset(0 100% 0 0)'},{opacity:1,clipPath:'inset(0 0% 0 0)'}],{duration:900,delay:1050,easing:'cubic-bezier(.5,0,.3,1)'}));
  [$('badge'),$('mbadge')].forEach(el=>anim(el,[{opacity:0,transform:'translateY(-120%) rotate(8deg)'},{opacity:1,transform:'translateY(0) rotate(-3deg)',offset:.6},{transform:'rotate(1.6deg)',offset:.8},{opacity:1,transform:'rotate(0deg)'}],{duration:1500,delay:700}).finished.then(()=>sway(el)));
  anim($('hint'),[{opacity:0},{opacity:.85}],{duration:600,delay:1800});
}
// idle sway + hover swing on the lanyard badge
function sway(el){ if(RM) return; el._sway = el.animate([{transform:'rotate(-1.1deg)'},{transform:'rotate(1.1deg)'}],{duration:3200,iterations:Infinity,direction:'alternate',easing:'ease-in-out'}); }
$('badgeHit').addEventListener('pointerenter',()=>{ const b=$('badge'); if(RM||mode!=='hero') return; b.animate([{transform:'rotate(0)'},{transform:'rotate(-6deg)'},{transform:'rotate(4deg)'},{transform:'rotate(-2deg)'},{transform:'rotate(0)'}],{duration:1400,easing:'ease-out',composite:'add'}); });

let started=false;
function go(){ if(started) return; started=true; requestAnimationFrame(entrance); }
Promise.race([ Promise.all([document.fonts.ready, new Promise(r=>{ const i=$('plate'); i.complete?r():i.onload=i.onerror=r; })]), new Promise(r=>setTimeout(r,2500)) ]).then(go);
setTimeout(go,4000); // failsafe

/* ---------- case content ---------- */
let idx=0, busy=false;
function fillCase(i){
  const c=CASES[i];
  $('tTitle').textContent=c.title; $('tR1').textContent=c.r[0]; $('tR2').textContent=c.r[1]; $('tR3').textContent=c.r[2];
  $('dKey').textContent=c.k; $('dText').textContent=c.d; $('dNum').textContent=String(i+1).padStart(2,'0')+' / '+String(CASES.length).padStart(2,'0');
  $('prev').classList.toggle('dim', i===0);
}
function caseIn(i, first){
  fillCase(i);
  track('project_open',{project_id:projects[i].id});
  const D = RM?0:1;
  const t=$('ticket');
  t.animate([{opacity:0,transform:'translateY(-60px) rotate(-6deg)'},{opacity:1,transform:'translateY(6px) rotate(1.2deg)',offset:.7},{opacity:1,transform:'none'}],{duration:800*D,easing:ease,fill:'both',delay:first?150*D:0});
  [...$('desc').children].forEach((el,k)=>el.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:600*D,delay:(first?250:80)*D+k*70*D,easing:ease,fill:'both'}));
}
function caseOut(){
  const D = RM?0:1;
  const a=$('ticket').animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-40px) rotate(4deg)'}],{duration:380*D,easing:'cubic-bezier(.5,0,.75,0)',fill:'both'});
  [...$('desc').children].forEach((el,k)=>el.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-10px)'}],{duration:300*D,delay:k*40*D,easing:'ease-in',fill:'both'}));
  return a.finished;
}
async function switchCase(dir){
  if(busy||mode!=='case') return;
  const ni=idx+dir; if(ni<0) return toHero(); if(ni>=CASES.length) { return swapTo(0); }
  swapTo(ni);
}
async function swapTo(ni){
  busy=true; const old=slides[idx], nv=slides[ni];
  const D = RM?0:1;
  await Promise.all([ caseOut(), old.animate([{opacity:1},{opacity:0}],{duration:350*D,fill:'both'}).finished ]);
  idx=ni;

  $('flash').animate([{opacity:0},{opacity:.35},{opacity:0}],{duration:420*D});
  nv.animate([{opacity:0,transform:'scale(1.04)'},{opacity:1,transform:'scale(1)'}],{duration:500*D,easing:ease,fill:'both'});
  caseIn(ni,false); place('case');

  setTimeout(()=>busy=false, 520*D);
}

/* ---------- hero → laptop dive ---------- */
function heroOut(){
  const D=RM?0:1, o={duration:380*D,easing:'cubic-bezier(.5,0,.75,0)',fill:'forwards'};
  [$('wm'),$('mwm')].forEach(el=>el.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-40px)'}],o));
  [$('script'),$('mscript')].forEach(el=>el.animate([{opacity:1},{opacity:0}],o));
  [$('badge'),$('mbadge')].forEach(el=>{ el._sway&&el._sway.cancel(); el.animate([{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-110%) rotate(-6deg)'}],o); });
  return new Promise(r=>setTimeout(r,330*D));
}
function heroIn(){
  const D=RM?0:1, o={duration:700*D,easing:ease,fill:'forwards'};
  [$('wm'),$('mwm')].forEach(el=>el.animate([{opacity:0,transform:'translateY(40px)'},{opacity:1,transform:'none'}],o));
  [$('script'),$('mscript')].forEach(el=>el.animate([{opacity:0,clipPath:'inset(0 100% 0 0)'},{opacity:1,clipPath:'inset(0 0 0 0)'}],Object.assign({},o,{delay:250*D})));
  [$('badge'),$('mbadge')].forEach(el=>el.animate([{opacity:0,transform:'translateY(-110%) rotate(6deg)'},{opacity:1,transform:'translateY(0) rotate(-2deg)',offset:.7},{opacity:1,transform:'rotate(0)'}],Object.assign({},o,{duration:1100*D})).finished.then(()=>sway(el)));
}
async function toCase(){
  if(busy||mode!=='hero') return; busy=true; body.classList.add('busy');
  await heroOut();
  idx=0; fillCase(idx);
  if(RM){
    place('case'); caseplate.animate([{opacity:0},{opacity:1}],{duration:RM?0:500,fill:'forwards'});
    return arriveCase();
  }
  // play the Kling dive with an eased speed curve (~1.7 s for the 5 s clip)
  trans.currentTime=0; trans.style.opacity=1;
  // the hero photo must not ghost through the video's faded edges
  requestAnimationFrame(()=>requestAnimationFrame(()=>{ $('plate').style.visibility='hidden'; }));
  // hand the crisp cutout over to the video softly instead of popping it off
  cut.animate([{opacity:1},{opacity:0}],{duration:260,easing:'ease-out',fill:'forwards'}).finished.then(()=>{cut.getAnimations().forEach(a=>a.cancel()); cut.style.opacity=0;});
  const dur = trans.duration || 5.04;
  frame.style.setProperty('--glide','1.6s'); frame.classList.add('glide'); place('case');
  trans.playbackRate=2;
  await new Promise(resolve=>{
    let raf=0;
    const finish=()=>{
      clearTimeout(timeout); cancelAnimationFrame(raf);
      trans.removeEventListener('ended',finish); trans.removeEventListener('error',finish);
      resolve();
    };
    const timeout=setTimeout(finish,6500);
    const tick=()=>{
      const p=Math.min(trans.currentTime/dur,1);
      trans.playbackRate=Math.max(1.2,1.8+2.4*Math.sin(Math.PI*Math.min(p*1.08,1)));
      if(trans.ended||p>=.995) finish(); else raf=requestAnimationFrame(tick);
    };
    trans.addEventListener('ended',finish,{once:true}); trans.addEventListener('error',finish,{once:true});
    raf=requestAnimationFrame(tick); trans.play().catch(finish);
  });
  trans.pause();
  caseplate.style.opacity=1; caseplate.getAnimations().forEach(a=>a.cancel());
  trans.style.opacity=0;
  arriveCase();
}
function arriveCase(){
  mode='case'; $('caseUI').inert=false; body.classList.add('is-case'); body.classList.remove('busy');
  $('plate').style.visibility='hidden'; cut.getAnimations().forEach(a=>a.cancel()); cut.style.opacity=0;
  const D=RM?0:1;
  screen.style.opacity=1;
  $('flash').animate([{opacity:0},{opacity:.55},{opacity:0}],{duration:600*D,easing:'ease-out'});
  slides.forEach(v=>{v.getAnimations().forEach(a=>a.cancel());v.style.opacity=0;});
  slides[0].animate([{opacity:0,transform:'scale(1.06)'},{opacity:1,transform:'scale(1)'}],{duration:700*D,easing:ease,fill:'both'});
  caseIn(0,true); place('case');
  setTimeout(()=>{busy=false; frame.classList.remove('glide');}, 700*D);
}
async function toHero(){
  if(busy||mode!=='case') return; busy=true;
  const D=RM?0:1;
  await caseOut();
  $('caseUI').inert=true;
  screen.animate([{opacity:1},{opacity:0}],{duration:300*D,fill:'forwards'}).finished.then(()=>{screen.getAnimations().forEach(a=>a.cancel()); screen.style.opacity=0;});
  body.classList.remove('is-case'); mode='hero';
  frame.style.setProperty('--glide','.9s'); frame.classList.add('glide'); place('hero');
  $('plate').style.visibility='';
  cut.style.opacity=1; cut.animate([{opacity:0},{opacity:1}],{duration:700*D,delay:150*D,easing:'ease-out',fill:'backwards'});
  caseplate.animate([{opacity:1,filter:'blur(0px)'},{opacity:0,filter:'blur(12px)'}],{duration:800*D,easing:'cubic-bezier(.65,0,.35,1)',fill:'forwards'}).finished.then(()=>{caseplate.getAnimations().forEach(a=>a.cancel()); caseplate.style.opacity=0;});
  $('plate').animate([{transform:'scale(1.12)',filter:'blur(8px)'},{transform:'scale(1)',filter:'blur(0)'}],{duration:900*D,easing:'cubic-bezier(.2,.8,.2,1)'});
  setTimeout(heroIn, 250*D);
  setTimeout(()=>{busy=false; frame.classList.remove('glide');}, 1000*D);
}

/* ---------- input ---------- */
let wheelLock=0;
addEventListener('wheel',e=>{
  if(document.querySelector('dialog[open]') || e.ctrlKey)return;
  e.preventDefault(); const now=Date.now(); if(now<wheelLock||Math.abs(e.deltaY)<18) return; wheelLock=now+900;
  if(mode==='hero' && e.deltaY>0) toCase();
  else if(mode==='case') e.deltaY>0 ? switchCase(1) : switchCase(-1);
},{passive:false});
let ty=null,tx=null;
addEventListener('touchstart',e=>{ty=e.touches[0].clientY;tx=e.touches[0].clientX},{passive:true});
addEventListener('touchend',e=>{
  if(document.querySelector('dialog[open]') || ty==null) return; const dy=ty-e.changedTouches[0].clientY, dx=tx-e.changedTouches[0].clientX; ty=null;
  if(Math.max(Math.abs(dx),Math.abs(dy))<40) return;
  if(mode==='hero' && dy>0) return toCase();
  if(mode==='case'){ if(Math.abs(dx)>Math.abs(dy)) switchCase(dx>0?1:-1); else switchCase(dy>0?1:-1); }
},{passive:true});
addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]') || (e.key===' ' && e.target.closest('button,a,summary')))return;
  if(['ArrowDown','PageDown',' '].includes(e.key)){ e.preventDefault(); mode==='hero'?toCase():switchCase(1); }
  if(['ArrowUp','PageUp'].includes(e.key)){ e.preventDefault(); if(mode==='case') switchCase(-1); }
  if(e.key==='ArrowRight' && mode==='case') switchCase(1);
  if(e.key==='ArrowLeft' && mode==='case') switchCase(-1);
});
$('hint').onclick=()=>toCase();
$('navWork').onclick=()=>mode==='hero'?toCase():openPanel('projects',idx);
$('navStudio').onclick=()=>mode==='case'?toHero():openPanel('profile');
$('logo').onclick=()=>toHero();
$('next').onclick=()=>switchCase(1);
$('prev').onclick=()=>switchCase(-1);
$('screenHit').onclick=()=>switchCase(1);
$('navContacts').onclick=e=>{e.preventDefault();openPanel('results');};
$('navDiscuss').onclick=e=>{e.preventDefault();openPanel('contacts');};
$('detail').onclick=()=>openPanel('detail',idx);
for(const badge of document.querySelectorAll('.badge .hit')) badge.onclick=()=>openPanel('profile');
}
