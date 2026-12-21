import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { VideoScene } from '../components/VideoScene';
import { ResumeLink } from '../components/ResumeLink';

export function Hero() {
  return <section className="hero" id="intro">
    <VideoScene name="introduction" className="hero-video" label="Дмитрий идёт по современному офису" />
    <div className="hero-content wrap">
      <div className="hero-panel glass">
        <p className="eyebrow">Профессиональное портфолио · 2026</p>
        <h1>Дмитрий<br />Козлов<span>.</span></h1>
        <p className="hero-position"><strong>Логистика · Аналитика · Автоматизация</strong><br />Разработка цифровых решений</p>
        <div className="hero-actions">
          <a className="button dark" href="#projects"><span className="hero-cta-long">Посмотреть проекты</span><span className="hero-cta-short">Проекты</span> <ArrowUpRight size={17} /></a>
          <ResumeLink compact />
        </div>
      </div>
    </div>
    <a className="hero-down" href="#about" aria-label="Перейти к профессиональному развитию"><ArrowDown /></a>
  </section>;
}
