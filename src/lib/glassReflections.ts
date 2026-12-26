import { useEffect } from 'react';

// Sample the visible film at low resolution. The reflective bevel shares one
// texture across all surfaces, including panels mounted after the initial render.
export function useGlassReflections() {
  useEffect(() => {
    const root = document.documentElement;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const films = Array.from(document.querySelectorAll<HTMLVideoElement>('main video'));
    const visible = new Set<HTMLVideoElement>();
    const canvas = document.createElement('canvas');
    canvas.width = 96;
    canvas.height = 40;
    const context = canvas.getContext('2d');
    let timer = 0;
    let frame = 0;
    let pointerX = .5;
    let pointerY = .5;

    function updateLight() {
      frame = 0;
      if (reduced.matches || document.hidden) return;
      const phase = window.scrollY / Math.max(1, innerHeight);
      const x = 50 + 27 * Math.sin(phase * 1.4) + (pointerX - .5) * 32;
      root.style.setProperty('--reflection-x', x.toFixed(1) + '%');
      root.style.setProperty('--reflection-y', (40 + 25 * Math.cos(phase) + pointerY * 18).toFixed(1) + '%');
      root.style.setProperty('--reflection-angle', (128 + x * .6).toFixed(1) + 'deg');
    }
    function scheduleLight() {
      if (!frame && !reduced.matches) frame = requestAnimationFrame(updateLight);
    }
    function onPointer(event: PointerEvent) {
      pointerX = event.clientX / innerWidth;
      pointerY = event.clientY / innerHeight;
      scheduleLight();
    }
    function sample() {
      const film = [...visible].find(video => !video.paused && video.readyState >= 2);
      if (!film || !context) {
        root.style.removeProperty('--film-reflection');
        return;
      }
      context.drawImage(film, 0, 0, canvas.width, canvas.height);
      root.style.setProperty('--film-reflection', 'url("' + canvas.toDataURL('image/jpeg', .55) + '")');
    }
    function sync() {
      clearInterval(timer);
      root.style.removeProperty('--film-reflection');
      if (reduced.matches || document.hidden || !visible.size) return;
      sample();
      timer = window.setInterval(sample, 160);
    }
    const observer = new IntersectionObserver(entries => {
      entries.forEach(({ target, isIntersecting }) => {
        const film = target as HTMLVideoElement;
        if (isIntersecting) visible.add(film);
        else visible.delete(film);
      });
      sync();
    });
    films.forEach(film => observer.observe(film));
    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('scroll', scheduleLight, { passive: true });
    reduced.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      observer.disconnect();
      clearInterval(timer);
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('scroll', scheduleLight);
      reduced.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
      for (const property of ['--film-reflection', '--reflection-x', '--reflection-y', '--reflection-angle'])
        root.style.removeProperty(property);
    };
  }, []);
}
