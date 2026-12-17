import { Download } from 'lucide-react';
import { siteCopy } from '../content/site';
import { track } from '../lib/analytics';
import { assetUrl } from '../lib/assetUrl';

export function ResumeLink({ compact = false }: { compact?: boolean }) {
  return <a className={'resume-link glass' + (compact ? ' compact' : '')} href={assetUrl(siteCopy.resume.url)}
    download={siteCopy.resume.filename} aria-label={siteCopy.resume.label} onClick={() => track('resume_download')}>
    <Download size={17} />
    <span className={compact ? 'hero-cta-long' : undefined}>{siteCopy.resume.label}</span>
    {compact && <span className="hero-cta-short">Резюме PDF</span>}
    {!compact && <small>599 КБ</small>}
  </a>;
}
