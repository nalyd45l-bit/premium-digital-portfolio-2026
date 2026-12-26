import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Hero } from './sections/Hero';
import { AboutTasks } from './sections/AboutTasks';
import { Career } from './sections/Career';
import { Skills } from './sections/Skills';
import { Projects } from './sections/Projects';
import { Results } from './sections/Results';
import { Contact } from './sections/Contact';
import { CookieConsent } from './components/CookieConsent';
import { useGlassReflections } from './lib/glassReflections';
import { usePortfolioMotion } from './lib/portfolioMotion';
import { useSectionTracking } from './lib/sectionTracking';

const Office = lazy(() => import('./office/Office'));

const sections = [
  ['career', 'Опыт работы'], ['skills', 'Навыки и технологии'], ['projects', 'Избранные проекты'],
  ['results', 'Результаты'], ['contact', 'Контакты'],
] as const;

export default function App() {
  const [office, setOffice] = useState(false);
  const [menu, setMenu] = useState(false);
  const [active, setActive] = useState('');
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  useSectionTracking('full-page');
  usePortfolioMotion();
  useGlassReflections();

  // Pages redirects into a dynamically imported app, after native anchor resolution.
  useEffect(() => {
    const target = document.getElementById(location.hash.slice(1));
    if (target?.matches('main section')) target.scrollIntoView();
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id);
    }, { rootMargin: '-8% 0px -65% 0px' });
    document.querySelectorAll('main section[id]').forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!menu) return;
    const dismiss = (event: PointerEvent) => {
      if (!header.current?.contains(event.target as Node)) setMenu(false);
    };
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setMenu(false); toggle.current?.focus(); }
    };
    const resize = () => { if (window.innerWidth > 760) setMenu(false); };
    window.addEventListener('keydown', close);
    window.addEventListener('pointerdown', dismiss);
    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('keydown', close);
      window.removeEventListener('pointerdown', dismiss);
      window.removeEventListener('resize', resize);
    };
  }, [menu]);

  return <div className="cinematic-portfolio">
    <a className="skip-link" href="#main">Перейти к содержимому</a>
    <header className="workspace-header glass" ref={header}>
      <a className="site-identity" href="#intro" onClick={() => setMenu(false)}>Дмитрий Козлов</a>
      <button ref={toggle} className="workspace-menu icon-button" aria-label={menu ? 'Закрыть меню' : 'Открыть меню'}
        aria-controls="main-navigation" aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? <X /> : <Menu />}</button>
      <nav id="main-navigation" className={'workspace-nav' + (menu ? ' is-open' : '')} aria-label="Разделы портфолио">
        {sections.map(([id, label]) => <a key={id} href={'#' + id} aria-current={active === id ? 'location' : undefined}
          onClick={() => setMenu(false)}>{label}</a>)}
      </nav>
    </header>
    <main id="main" tabIndex={-1}>
      <Hero openOffice={() => setOffice(true)} officeOpen={office} />
      <div className="portfolio-gallery">
        <AboutTasks />
        <Career />
        <Skills />
        <Projects />
        <Results />
        <Contact />
      </div>
    </main>
    <footer className="workspace-footer wrap">
      <span>Дмитрий Козлов · Ульяновск</span>
      <button className="privacy-settings" onClick={() => window.dispatchEvent(new Event('portfolio:privacy'))}>Конфиденциальность</button>
      <a href="#intro">Наверх ↑</a>
    </footer>
    <CookieConsent />
    {office && <Suspense fallback={<div className="office-loading" role="status">Загружается офис…</div>}>
      <Office onClose={() => setOffice(false)} />
    </Suspense>}
  </div>;
}
