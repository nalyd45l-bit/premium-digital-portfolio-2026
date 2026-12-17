import { useId } from 'react';

type Point = [number, number, number];
type ScreenPoint = [number, number];

/** Orthographic projection keeps the five glass treads legible at phone sizes. */
export function CareerAmbient({ progress }: { progress: number }) {
  const id = useId().replace(/:/g, '');
  const paint = (name: string) => 'url(#' + id + '-' + name + ')';
  const angle = .53 + progress * .23;
  const pitch = .42;
  function project([x, y, z]: Point): ScreenPoint {
    const horizontal = x * Math.cos(angle) + z * Math.sin(angle);
    const depth = z * Math.cos(angle) - x * Math.sin(angle);
    return [210 + horizontal * 1.17, 111 + (depth * Math.sin(pitch) - y * Math.cos(pitch)) * 1.17];
  }
  const points = (face: Point[]) => face.map(point => project(point).join(',')).join(' ');
  const ids = ['top', 'active', 'front', 'edge'] as const;
  const colors = [
    ['#f1ffff', '#9ccecf', '#538994'],
    ['#f7ffff', '#c4f6ed', '#77c9c4'],
    ['#82aeb6', '#244555', '#5b848f'],
    ['#cfebed', '#567e8c', '#365562'],
  ];
  const cursor = progress * 4 - 2;
  const [orbX, orbY] = project([cursor * 63, cursor * 24 + 22, 0]);
  return <svg className="stair-art" aria-hidden="true" focusable="false" viewBox="0 -17 420 244">
    <defs>
      {ids.map((name, i) => <linearGradient key={name} id={id + '-' + name} x1="0" x2="1" y1="0" y2="1">
        <stop stopColor={colors[i][0]} /><stop offset=".48" stopColor={colors[i][1]} /><stop offset="1" stopColor={colors[i][2]} />
      </linearGradient>)}
      <linearGradient id={id + '-reflection'} x1="0" x2="1" y1="0" y2=".75">
        <stop stopColor="#fff" stopOpacity=".08"/><stop offset=".36" stopColor="#fff" stopOpacity=".05"/>
        <stop offset=".4" stopColor="#fff" stopOpacity=".55"/><stop offset=".53" stopColor="#fff" stopOpacity=".06"/>
        <stop offset=".82" stopColor="#b9e8ef" stopOpacity=".02"/><stop offset="1" stopColor="#fff" stopOpacity=".48"/>
      </linearGradient>
      <radialGradient id={id + '-orb'} cx=".31" cy=".24" r=".75">
        <stop stopColor="#fff"/><stop offset=".23" stopColor="#deffff"/><stop offset=".53" stopColor="#73d9d4"/>
        <stop offset=".83" stopColor="#367780"/><stop offset="1" stopColor="#c6fffa"/>
      </radialGradient>
      <radialGradient id={id + '-shadow'}>
        <stop stopColor="#031c27" stopOpacity=".46"/><stop offset="1" stopColor="#132d38" stopOpacity="0"/>
      </radialGradient>
    </defs>
    <g fill="none" stroke="#abd3d8" strokeWidth=".65" opacity=".22">
      {[-210,-140,-70,0,70,140,210].map(x => <polyline key={x} points={points([[x,-62,-120],[x,-62,120]])} />)}
      {[-120,-80,-40,0,40,80,120].map(z => <polyline key={z} points={points([[-210,-62,z],[210,-62,z]])} />)}
    </g>
    <ellipse cx="208" cy="170" rx="155" ry="20" transform="rotate(-13 208 170)" fill={paint('shadow')} />
    {[4,3,2,1,0].map(i => {
      const x = (i - 2) * 63;
      const intensity = Math.max(0, 1 - Math.abs(i - progress * 4));
      const y = (i - 2) * 24 + intensity * 5;
      const top: Point[] = [[x-28,y,-50],[x+28,y,-50],[x+28,y,50],[x-28,y,50]];
      const lower = top.map(([a,b,c]): Point => [a,b-11,c]);
      const layer: Point[] = [[x-28,y-7,-50],[x-28,y-7,50],[x+28,y-7,50]];
      return <g key={i} strokeLinejoin="round">
        <polygon points={points([lower[0],lower[1],lower[2],lower[3]])} fill="#172f3b" opacity=".45" />
        <polygon points={points([top[0],top[3],lower[3],lower[0]])} fill={paint('edge')} stroke="#aacbd4" strokeWidth=".7" />
        <polygon points={points([top[2],top[3],lower[3],lower[2]])} fill={paint('front')} stroke="#a9c5cc" strokeWidth=".8" />
        <polygon points={points(top)} fill={paint('top')} fillOpacity=".77" stroke="#ecffff" strokeWidth="1.2" />
        <polygon points={points(top)} fill={paint('active')} opacity={intensity * .74} />
        <polygon points={points(top)} fill={paint('reflection')} />
        <polyline points={points([top[0],top[3],top[2]])} fill="none" stroke="#f4ffff" strokeWidth="1.7" />
        <polyline points={points(layer)} fill="none" stroke="#cbfbfb" strokeWidth=".9" opacity={.35 + intensity * .65} />
      </g>;
    })}
    <ellipse cx={orbX} cy={orbY + 17} rx="10" ry="3" fill="#204554" opacity=".42" />
    <circle cx={orbX} cy={orbY} r="8" fill={paint('orb')} stroke="#d7fffc" strokeWidth=".8"/>
  </svg>;
}
