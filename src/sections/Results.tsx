import { Boxes, ScanLine, CalendarDays, BadgeCheck } from 'lucide-react';
import { results } from '../content/site';

const symbols = [Boxes, ScanLine, CalendarDays, BadgeCheck];

export function Results() {
  return <section id="results" className="portfolio-results">
    <div className="wrap">
      <div className="section-heading"><h2>Результаты</h2><p>Показатели по направлениям работы.</p></div>
      <div className="outcomes">{results.map((result, index) => {
        const Icon = symbols[index];
        return <details key={result.label}>
          <summary><Icon size={28} strokeWidth={1.45}/><span><small>{result.company}</small>
            <strong>{result.prefix}{result.value.toLocaleString('ru-RU')}{result.suffix}</strong>{result.label}</span>
          </summary>
          <p>{result.description}</p>
        </details>;
      })}</div>
    </div>
  </section>;
}
