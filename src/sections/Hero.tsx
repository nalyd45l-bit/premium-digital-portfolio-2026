import { ArrowDown, DoorOpen } from 'lucide-react';
import { VideoScene } from '../components/VideoScene';
import { ResumeLink } from '../components/ResumeLink';

export function Hero({ openOffice, officeOpen }: { openOffice: () => void; officeOpen: boolean }) {
  return <section className="hero" id="intro">
    <VideoScene name="introduction" className="hero-video" label="Дмитрий идёт по современному офису" playbackEnabled={!officeOpen} />
    <div className="hero-content wrap">
      <div className="hero-panel glass">
        <p className="eyebrow">Портфолио · 2026</p>
        <h1>Дмитрий <span>Козлов</span></h1>
        <p className="hero-position"><strong>Логистика · Аналитика · Автоматизация</strong><br />Разработка цифровых решений</p>
        <div className="hero-actions">
          <button type="button" className="button office-enter" onClick={openOffice} aria-haspopup="dialog"><DoorOpen size={18} /> Войти в офис</button>
          <ResumeLink compact />
        </div>
      </div>
    </div>
    <a className="hero-down" href="#about" aria-label="Перейти к профессиональному развитию"><ArrowDown /></a>
  </section>;
}
