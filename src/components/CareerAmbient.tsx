import {useEffect, useRef} from 'react';
import {assetUrl} from '../lib/assetUrl';
import type {startCareerScene} from './careerScene';

/** The still image remains visible until WebGL is ready or when motion is reduced. */
export function CareerAmbient({progress}:{progress:number}){
  const containerRef=useRef<HTMLDivElement>(null);
  const sceneRef=useRef<ReturnType<typeof startCareerScene>|null>(null);
  const progressRef=useRef(progress);
  progressRef.current=progress;

  useEffect(()=>{sceneRef.current?.setProgress(progress)},[progress]);

  useEffect(()=>{
    const container=containerRef.current;
    if(!container)return;
    const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
    let cancelled=false;
    let loading=false;
    let visible=false;

    const load=async()=>{
      if(cancelled||loading||sceneRef.current||!visible||motion.matches||document.hidden)return;
      loading=true;
      try{
        const {startCareerScene}=await import('./careerScene');
        if(!cancelled&&visible&&!motion.matches&&!document.hidden){
          sceneRef.current=startCareerScene(container);
          sceneRef.current.setProgress(progressRef.current);
        }
      }catch{
        // The background image is the fallback on devices without WebGL.
      }finally{loading=false}
    };
    const sync=()=>{
      if(!visible||motion.matches||document.hidden){sceneRef.current?.dispose();sceneRef.current=null}
      else void load();
    };
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()},{threshold:.1});
    observer.observe(container);
    motion.addEventListener('change',sync);
    document.addEventListener('visibilitychange',sync);
    return()=>{cancelled=true;observer.disconnect();motion.removeEventListener('change',sync);document.removeEventListener('visibilitychange',sync);sceneRef.current?.dispose();sceneRef.current=null};
  },[]);

  return <div ref={containerRef} className="career-ambient" style={{backgroundImage:`url("${assetUrl('/images/office-continuum.webp')}")`}} aria-hidden="true"/>;
}
