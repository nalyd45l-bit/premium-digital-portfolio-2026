import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { ArrowUpRight, DoorOpen, Mouse, Move, RotateCcw, X } from 'lucide-react';
import { createOfficeScene } from './officeScene';
import { OfficeContent } from './OfficeContent';
import { zones, type OfficeZone } from './zones';
import '../styles/office.css';

const movementCodes = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);

export default function Office({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const surface = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLElement>(null);
  const markers = useRef<HTMLButtonElement[]>([]);
  const controller = useRef<ReturnType<typeof createOfficeScene> | null>(null);
  const [selected, setSelected] = useState<OfficeZone | null>(null);
  const [failed, setFailed] = useState(false);
  const backTo = useRef<HTMLElement | null>(null);
  const drag = useRef<{ id: number; x: number; y: number; travel: number } | null>(null);
  const pad = useRef<number | null>(null);
  const zone = zones.find(item => item.id === selected);

  useEffect(() => {
    const element = dialog.current!;
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    element.showModal();
    document.body.style.overflow = 'hidden';
    const viewport = window.visualViewport;
    function fitControls() {
      const readingScale = Math.min(3, 1 / Math.max(.33, viewport?.scale ?? 1));
      element.style.setProperty('--office-touch-unit', Math.max(1, readingScale) + 'px');
    }
    fitControls();
    viewport?.addEventListener('resize', fitControls);
    return () => {
      viewport?.removeEventListener('resize', fitControls);
      element.close();
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    const element = surface.current!;
    const onContextLost = (event: Event) => { event.preventDefault(); setFailed(true); };
    element.addEventListener('webglcontextlost', onContextLost, true);
    try {
      controller.current = createOfficeScene(element, markers.current.filter(Boolean));
    } catch {
      setFailed(true);
    }
    function onKey(event: KeyboardEvent) {
      if (!movementCodes.has(event.code) || event.altKey || event.ctrlKey || event.metaKey ||
        dialog.current?.querySelector('.office-panel')) return;
      event.preventDefault();
      controller.current?.key(event.code, event.type === 'keydown');
    }
    const stop = () => controller.current?.stop();
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKey);
    window.addEventListener('blur', stop);
    document.addEventListener('visibilitychange', stop);
    return () => {
      element.removeEventListener('webglcontextlost', onContextLost, true);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onKey);
      window.removeEventListener('blur', stop);
      document.removeEventListener('visibilitychange', stop);
      controller.current?.dispose();
      controller.current = null;
    };
  }, []);

  useEffect(() => {
    if (failed) controller.current?.pause(true);
  }, [failed]);

  function openZone(id: OfficeZone, button: HTMLElement, visit = false) {
    backTo.current = button;
    if (visit) controller.current?.visit(id);
    controller.current?.pause(true);
    setSelected(id);
    requestAnimationFrame(() => panel.current?.focus());
  }

  function closePanel() {
    setSelected(null);
    controller.current?.pause(failed);
    requestAnimationFrame(() => {
      const previous = backTo.current;
      if (previous?.isConnected && !previous.hidden) previous.focus({ preventScroll: true });
      else surface.current?.focus({ preventScroll: true });
    });
  }

  function goTo(id: string) {
    onClose();
    requestAnimationFrame(() => {
      const target = document.getElementById(id);
      if (target) {
        history.replaceState(null, '', '#' + id);
        target.scrollIntoView();
        target.querySelector<HTMLElement>('h2')?.setAttribute('tabindex', '-1');
        target.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
      }
    });
  }

  function startLook(event: PointerEvent<HTMLDivElement>) {
    if (selected || failed || drag.current || event.button !== 0 ||
      (event.target as Element).closest('button')) return;
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, travel: 0 };
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function changeLook(event: PointerEvent<HTMLDivElement>) {
    const from = drag.current;
    if (!from || from.id !== event.pointerId) return;
    from.travel += Math.hypot(event.clientX - from.x, event.clientY - from.y);
    if (from.travel > 5) controller.current?.look(event.clientX - from.x, event.clientY - from.y);
    from.x = event.clientX;
    from.y = event.clientY;
  }
  function stopLook(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.id !== event.pointerId) return;
    const travel = drag.current.travel;
    drag.current = null;
    if (event.type === 'pointerup' && travel <= 5) {
      const hit = controller.current?.pick(event.clientX, event.clientY);
      if (hit) openZone(hit, event.currentTarget);
    }
  }

  function adjustPad(event: PointerEvent<HTMLButtonElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    let x = (event.clientX - rect.x - rect.width / 2) / (rect.width * .32);
    let y = (event.clientY - rect.y - rect.height / 2) / (rect.height * .32);
    const length = Math.max(1, Math.hypot(x, y));
    x /= length;
    y /= length;
    event.currentTarget.style.setProperty('--joystick-x', `${x * rect.width * .23}px`);
    event.currentTarget.style.setProperty('--joystick-y', `${y * rect.height * .23}px`);
    controller.current?.move(x, y);
  }
  function stopPad(event: PointerEvent<HTMLButtonElement>) {
    if (pad.current !== event.pointerId) return;
    pad.current = null;
    event.currentTarget.style.removeProperty('--joystick-x');
    event.currentTarget.style.removeProperty('--joystick-y');
    controller.current?.move(0, 0);
  }

  return <dialog ref={dialog} className="office-dialog" aria-label="Виртуальный офис Дмитрия Козлова"
    onKeyDown={event => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      if (event.repeat) return;
      if (selected) closePanel();
      else onClose();
    }}
    onCancel={event => { event.preventDefault(); if (selected) closePanel(); else onClose(); }}>
    <div className="office-surface" ref={surface} tabIndex={0} aria-label="Трёхмерная сцена офиса"
      onPointerDown={startLook} onPointerMove={changeLook} onPointerUp={stopLook}
      onPointerCancel={stopLook} onLostPointerCapture={stopLook}>
      {zones.map((item, index) => <button key={item.id} hidden className="office-pin"
        ref={element => { if (element) markers.current[index] = element; }}
        onClick={event => openZone(item.id, event.currentTarget)}
        aria-label={'Открыть в офисе · ' + item.label}>{item.short}<ArrowUpRight size={13} /></button>)}
    </div>
    <div className="office-head">
      <span className="office-name">Дмитрий Козлов <small>Виртуальный офис</small></span>
      <div className="office-head-actions">
        {!failed && <button className="office-exit office-reset" onClick={() => {
          if (selected) closePanel();
          controller.current?.resetView();
        }}><RotateCcw size={17} /><span>К входу</span></button>}
        <button className="office-exit" onClick={onClose} autoFocus><DoorOpen size={18} /><span>Выйти из офиса</span></button>
      </div>
    </div>
    {failed && <p className="office-fallback" role="status">3D недоступно в этом браузере. Все материалы можно открыть через меню офиса.</p>}
    <div className="office-commands">
      {!failed && !selected && <>
        <p className="office-help"><Mouse size={15} /> WASD · Поворот перетаскиванием</p>
        <p className="office-touch-help">Джойстик · Свайп для поворота</p>
        <button className="office-joystick" aria-label="Джойстик перемещения" tabIndex={-1}
          onPointerDown={event => {
            if (pad.current !== null) return;
            pad.current = event.pointerId;
            event.currentTarget.setPointerCapture(event.pointerId);
            adjustPad(event);
          }}
          onPointerMove={event => { if (pad.current === event.pointerId) adjustPad(event); }}
          onPointerUp={stopPad} onPointerCancel={stopPad} onLostPointerCapture={stopPad}>
          <span><Move size={21} /></span>
        </button>
      </>}
      <nav className="office-route" aria-label="Зоны офиса">
        {zones.map(item => <button key={item.id} aria-pressed={selected === item.id}
          onClick={event => {
            if (selected === item.id) closePanel();
            else openZone(item.id, event.currentTarget, true);
          }}>{item.short}</button>)}
      </nav>
    </div>
    {zone && <section className="office-panel" ref={panel} tabIndex={-1}
      aria-labelledby="office-panel-title" key={zone.id}>
      <header>
        <h2 id="office-panel-title">{zone.label}</h2>
        <button aria-label="Закрыть панель" onClick={closePanel}><X size={21} /></button>
      </header>
      <OfficeContent zone={zone.id} goTo={goTo} />
    </section>}
  </dialog>;
}
