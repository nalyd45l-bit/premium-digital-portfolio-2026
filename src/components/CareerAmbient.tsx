import { useId } from 'react';

/** Project a twisted, translucent sheet into a fixed view box. Each strip shares its neighbour's edge. */
export function CareerAmbient({ progress }: { progress: number }) {
  const id = useId();
  const slices = 84;
  function edge(t: number, side: number) {
    const turn = t * Math.PI * 2.45 + progress * 1.65 - .8;
    const wave = Math.sin(t * Math.PI * 2.1 - progress * .65);
    const depth = side * Math.cos(turn);
    return [26 + 368 * t + depth * 18, 131 - 65 * t + wave * 20 + side * Math.sin(turn) * 47 + depth * 9];
  }
  return <svg className="stair-art" viewBox="0 0 420 203" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id={id + 'shadow'}><stop stopColor="#0d3642" stopOpacity=".23"/><stop offset="1" stopColor="#204554" stopOpacity="0"/></radialGradient>
      {Array.from({ length: slices }, (_, i) => {
        const t = i / slices;
        const shine = (1 + Math.cos(t * 15 - progress * 4)) / 2;
        return <linearGradient key={i} id={id + i} x1="0" x2=".28" y1="0" y2="1">
          <stop stopColor="#fcffff" stopOpacity={.68 + shine * .3}/>
          <stop offset=".18" stopColor="#b5d6dd" stopOpacity=".63"/>
          <stop offset=".42" stopColor="#315364" stopOpacity={.24 + shine * .44}/>
          <stop offset=".72" stopColor="#d7eff2" stopOpacity={.38 + shine * .55}/>
          <stop offset="1" stopColor="#416375" stopOpacity=".72"/>
        </linearGradient>;
      })}
    </defs>
    <ellipse cx="212" cy="170" rx="162" ry="15" fill={'url(#' + id + 'shadow)'}/>
    {Array.from({ length: slices }, (_, i) => {
      const t = i / slices;
      const next = Math.min(1,(i + 1.13) / slices);
      const points = [edge(t,-1),edge(next,-1),edge(next,1),edge(t,1)];
      return <polygon key={i} points={points.map(p => p.join(',')).join(' ')} fill={'url(#' + id + i + ')'}/>;
    })}
    {[-1,1].map(side => <polyline key={side}
      points={Array.from({length: slices + 1}, (_,i) => edge(i/slices,side).join(',')).join(' ')}
      fill="none" stroke={side === 1 ? '#f5ffff' : '#688996'} strokeWidth={side === 1 ? 1.85 : .85}/>)}
  </svg>;
}
