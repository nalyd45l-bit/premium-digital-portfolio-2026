import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ArrowRight, X, Maximize2 } from "lucide-react";
import { projects } from "../content/projects";
import { siteCopy } from "../content/site";
import { track } from "../lib/analytics";
import { assetUrl } from "../lib/assetUrl";
export function Projects() {
  const [index, setIndex] = useState(0);
  const [opened, setOpened] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const tabs = useRef<HTMLDivElement>(null);
  const project = projects[index];

  useEffect(() => {
    const d = dialog.current;
    if (!opened || !d) return;
    const focus = document.activeElement as HTMLElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    d.showModal();
    return () => {
      d.close();
      document.body.style.overflow = overflow;
      focus?.focus();
    };
  }, [opened]);
  const select = (i: number) => {
    setIndex(i);
    track("project_open", { project_id: projects[i].id });
  };
  const image = assetUrl(`/source-materials/assets/${project.image}`);
  return (
    <section id="projects" className="portfolio-projects">
      <div className="wrap">
        <div className="section-heading" data-reveal>
          <div>
            <span className="eyebrow">{siteCopy.projects.eyebrow}</span>
            <h2>{siteCopy.projects.title}</h2>
            <p>Четыре проекта по автоматизации логистики и работе с данными.</p>
          </div>
        </div>
        <div
          className="project-tabs"
          role="tablist"
          aria-label="Проекты"
          ref={tabs}
        >
          {projects.map((p, i) => (
            <button
              id={`project-tab-${p.id}`}
              role="tab"
              aria-selected={index === i}
              aria-controls="project-presentation"
              tabIndex={index === i ? 0 : -1}
              className={index === i ? "selected" : ""}
              key={p.id}
              onClick={() => {
                select(i);
                const panel = document.getElementById("project-presentation");
                if (panel && panel.getBoundingClientRect().top < 60) {
                  panel.scrollIntoView({block: "start"});
                }
              }}
              onKeyDown={(e) => {
                if (
                  ["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)
                ) {
                  e.preventDefault();
                  const next =
                    e.key === "Home"
                      ? 0
                      : e.key === "End"
                        ? projects.length - 1
                        : (index +
                            projects.length +
                            (e.key === "ArrowRight" ? 1 : -1)) %
                          projects.length;
                  select(next);
                  (tabs.current?.children[next] as HTMLElement)?.focus();
                }
              }}
            >
              <img
                src={assetUrl(`/source-materials/assets/${p.image}`)}
                alt=""
                loading="lazy"
              />
              <strong>{p.title}</strong>
            </button>
          ))}
        </div>
        <div
          className="project-presentation"
          id="project-presentation"
          role="tabpanel"
          aria-labelledby={`project-tab-${project.id}`}
          key={project.id}
        >
          <div className="project-stage glass">
            <div className="stage-label">
              <span>{project.category}</span>
              <span>Оригинальный материал проекта</span>
            </div>
            <button
              className={`case-image case-image-${project.id}`}
              onClick={() => {
                setOpened(true);
                track("project_open", { project_id: project.id });
              }}
              aria-label={`Открыть подробности: ${project.title}`}
            >
              <img
                src={image}
                alt={project.alt}
                loading="lazy"
                decoding="async"
              />
              <span className="image-inspect glass">
                <Maximize2 size={16} />
                Рассмотреть проект
              </span>
            </button>
          </div>
          <div className="project-summary-row">
            <div>
              <span className="eyebrow">
                {project.number} / {project.category}
              </span>
              <h3>{project.title}</h3>
              <p>{project.intro}</p>
              <div className="project-tech-tags">
                {project.tags.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
            </div>
            <div className="project-short-result">
              <span className="eyebrow">РЕЗУЛЬТАТ</span>
              <p>{project.result}</p>
              <button
                className="text-link"
                onClick={() => {
                  setOpened(true);
                  track("project_open", { project_id: project.id });
                }}
              >
                Подробнее
                <ArrowRight size={17} />
              </button>
            </div>
          </div>
        </div>
      </div>
      <dialog
        ref={dialog}
        className="project-dialog"
        aria-labelledby="case-dialog-title"
        onCancel={() => setOpened(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setOpened(false);
        }}
      >
        {opened && (
          <>
            <div className="dialog-top">
              <span className="eyebrow">{project.number} / ПРОЕКТ</span>
              <button
                className="icon-button"
                onClick={() => setOpened(false)}
                aria-label="Закрыть проект"
              >
                <X />
              </button>
            </div>
            <div className="project-dialog-body">
              <h2 id="case-dialog-title">{project.title}</h2>
              <p className="case-lead">{project.intro}</p>
              <a
                className="original-image"
                href={image}
                target="_blank"
                rel="noreferrer"
              >
                <img src={image} alt={project.alt} />
                <span>Открыть оригинальное изображение ↗</span>
              </a>
              <div className="case-detail-grid">
                <article>
                  <h3>Задача</h3>
                  <p>{project.problem}</p>
                </article>
                <article>
                  <h3>Мой вклад</h3>
                  <p>{project.role}</p>
                </article>
              </div>
              <article className="case-solution">
                <h3>Решение и функции</h3>
                <ul>
                  {project.functions.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </article>
              <article className="case-architecture">
                <h3>Как устроено</h3>
                <p>{project.architecture}</p>
              </article>
              <div className="project-tech-tags">
                {project.tags.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
              <article className="case-result">
                <h3>Результат</h3>
                <p>{project.result}</p>
              </article>
              {project.note && <p className="case-note">{project.note}</p>}
              {project.url && (
                <a
                  className="button dark"
                  href={project.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  {project.linkLabel}
                  <ArrowUpRight size={17} />
                </a>
              )}
            </div>
          </>
        )}
      </dialog>
    </section>
  );
}
