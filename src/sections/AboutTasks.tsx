import { useEffect, useRef } from 'react';

export function AboutTasks() {
  const heading = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = heading.current!;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let entrance: Animation | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      if (!motion.matches) {
        entrance = node.animate([
          { transform: 'translateY(-16px)', opacity: .35 },
          { transform: 'translateY(0)', opacity: 1 },
        ], { duration: 720, easing: 'cubic-bezier(.22,.7,.25,1)' });
      }
    }, { threshold: .35 });
    const adapt = () => { if (motion.matches) entrance?.cancel(); };
    observer.observe(node);
    motion.addEventListener('change', adapt);
    return () => {
      observer.disconnect();
      entrance?.cancel();
      motion.removeEventListener('change', adapt);
    };
  }, []);

  return <section id="about" className="about-tasks" aria-labelledby="about-title">
    <div ref={heading} className="wrap">
      <span className="eyebrow">Профессиональный профиль</span>
      <h2 id="about-title">Обо мне. Человек за проектами.</h2>
    </div>
  </section>;
}
