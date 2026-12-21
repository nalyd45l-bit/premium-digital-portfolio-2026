import { useEffect } from 'react';

export function usePortfolioMotion() {
  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const animations = new Set<Animation>();
    const observer = new IntersectionObserver(entries => {
      entries.forEach((entry, index) => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        if (preference.matches || entry.target.contains(document.activeElement)) return;
        const animation = entry.target.animate([
          { opacity: .42, transform: 'translateY(17px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ], {
          duration: 540,
          delay: Math.min(index, 4) * 55,
          easing: 'cubic-bezier(.22,1,.36,1)',
          fill: 'backwards',
        });
        animations.add(animation);
        animation.finished.catch(() => {}).finally(() => animations.delete(animation));
      });
    }, { threshold: .12 });

    document.querySelectorAll(
      '.growth-panel, .career-exhibit, .career-row, .section-heading, .featured-tool, .project-tabs button, .outcomes details, .contact-main, .offer-panel',
    ).forEach(element => observer.observe(element));

    const cancel = () => animations.forEach(animation => animation.cancel());
    preference.addEventListener('change', cancel);
    return () => {
      observer.disconnect();
      preference.removeEventListener('change', cancel);
      cancel();
    };
  }, []);
}
