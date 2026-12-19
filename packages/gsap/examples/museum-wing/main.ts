// Museum Wing: a hall that vertical scroll slides sideways; the full view scrolls inside the piece, the card pans by itself
import { gsap } from 'gsap';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import type { Mount } from '@/types.ts';
import { createLive } from '../../shared/live.ts';
import { buildHall } from './hall.ts';
import { createInspector } from './inspect.ts';
import { buildMinimap } from './map.ts';
import { buildScroll, measure, type Layout } from './scroll.ts';
import './style.css';
import './hud.css';

gsap.registerPlugin(ScrollToPlugin);

const div = (cls: string, parent?: Element): HTMLDivElement => {
  const d = document.createElement('div');
  d.className = cls;
  parent?.append(d);
  return d;
};

const mount: Mount = (el, { preview, signal }) => {
  const root = div('mw', el);
  const hall = buildHall();
  const stage = div('mw-stage');
  stage.append(hall.strip);
  // Full view: a scroller holding a tall spacer and the sticky stage. The card has only the stage.
  const scroller = div('mw-scroll');
  const track = div('mw-track', scroller);
  if (preview) {
    root.append(stage);
  } else {
    track.append(stage);
    root.append(scroller);
  }

  const live = createLive();
  let ctx: gsap.Context | undefined;
  let layout: Layout = { overflow: 0, paintings: [], rooms: [], width: 1 };
  let size = { w: 0, h: 0 };
  let disposed = false;
  let resizeTimer = 0;
  let jump: gsap.core.Tween | undefined;
  let ro: ResizeObserver | undefined;

  const inspector = preview ? undefined : createInspector(root, hall.slots, live, signal);
  const nearest = (): number => {
    let best = 0;
    layout.paintings.forEach((y, i) => {
      if (Math.abs(y - scroller.scrollTop) < Math.abs((layout.paintings[best] ?? 0) - scroller.scrollTop)) best = i;
    });
    return best;
  };

  // Jumps are per-input ScrollTo tweens: outside the context, tracked, and each replaces the last
  const scrollTo = (y: number): void => {
    jump?.kill();
    const dist = Math.abs(y - scroller.scrollTop);
    jump = live.add(gsap.to(scroller, { scrollTo: { y, autoKill: true }, duration: Math.min(2, 0.5 + dist / 1400), ease: 'power2.inOut' }));
  };
  const goRoom = (i: number): void => {
    if (inspector && inspector.index < 0 && layout.rooms[i] !== undefined) scrollTo(layout.rooms[i]);
  };
  const step = (dir: number): void => {
    if (!inspector || inspector.index >= 0) return;
    const here = scroller.scrollTop;
    const ys = layout.paintings;
    const target = dir > 0 ? ys.findIndex((y) => y > here + 8) : ys.findLastIndex((y) => y < here - 8);
    if (target >= 0) scrollTo(ys[target] ?? here);
  };

  const minimap = preview ? undefined : buildMinimap({ onRoom: goRoom, onStep: step, signal });
  if (minimap) root.append(minimap.el);

  /** Lays the hall out for the current size and rebuilds this piece's triggers from scratch */
  const assemble = (): void => {
    const w = el.clientWidth;
    const h = el.clientHeight;
    size = { w, h };
    root.style.setProperty('--h', `${h}px`);
    root.style.setProperty('--w', `${w}px`);
    root.dataset.narrow = w < 520 ? 'true' : 'false';
    const progress = layout.overflow > 0 ? scroller.scrollTop / layout.overflow : 0;
    jump?.kill();
    ctx?.revert();
    layout = measure(hall, w, h);
    if (!preview) {
      track.style.height = `${layout.overflow + h}px`;
      scroller.scrollTop = progress * layout.overflow;
      const x0 = hall.strip.getBoundingClientRect().left;
      minimap?.setLayout(
        hall.rooms.map((r) => {
          const b = r.getBoundingClientRect();
          return { left: b.left - x0, width: b.width };
        }),
        layout.width,
      );
    }
    ctx = gsap.context(() => {
      if (preview) {
        // The card pans through the hall on one long yoyo tween; the lights are simply on
        for (const s of hall.slots) s.light.classList.add('on');
        gsap.to(hall.strip, { x: -layout.overflow, duration: Math.max(10, layout.overflow / 55), ease: 'sine.inOut', repeat: -1, yoyo: true, repeatDelay: 1.2, delay: 0.4 });
        return;
      }
      buildScroll({ hall, scroller, track, layout, h, scroll0: scroller.scrollTop, stageW: w, onScroll: (px) => minimap?.update(px, w) });
    }, el);
    minimap?.update(scroller.scrollTop, w);
  };

  // Split text must wait for the webfont, or its lines come back empty
  void document.fonts.ready.then(() => {
    if (disposed) return;
    assemble();
    ro = new ResizeObserver(() => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (!disposed && (el.clientWidth !== size.w || el.clientHeight !== size.h)) assemble();
      }, 120);
    });
    ro.observe(el);
  });

  if (!preview && inspector) {
    hall.strip.addEventListener(
      'click',
      (e) => {
        const frame = (e.target as Element).closest('.mw-frame');
        const i = hall.slots.findIndex((s) => s.frame === frame);
        if (i >= 0) {
          el.focus({ preventScroll: true });
          inspector.open(i);
        }
      },
      { signal },
    );
    // The piece takes the keys while it has focus; a click or tap anywhere in it focuses it
    stage.addEventListener('focusin', () => (stage.scrollLeft = 0), { signal });
    el.tabIndex = 0;
    el.style.outline = 'none';
    el.addEventListener('pointerdown', () => el.focus({ preventScroll: true }), { signal });
    el.addEventListener(
      'keydown',
      (e) => {
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        const onButton = (e.target as Element).closest('button') !== null;
        if (onButton && (e.key === 'Enter' || e.key === ' ')) return; // the button's own activation
        const open = inspector.index >= 0;
        if (e.key === 'Escape') inspector.close();
        else if (e.key === 'Enter') {
          if (open) inspector.close();
          else inspector.open(nearest());
        } else if (open) return;
        else if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(e.key)) step(e.shiftKey && e.key === ' ' ? -1 : 1);
        else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) step(-1);
        else if (e.key >= '1' && e.key <= '3') goRoom(Number(e.key) - 1);
        else return;
        e.preventDefault();
      },
      { signal },
    );
  }

  return () => {
    disposed = true;
    window.clearTimeout(resizeTimer);
    jump = undefined;
    live.kill();
    ctx?.revert();
    ro?.disconnect();
    el.removeAttribute('tabindex');
    el.style.outline = '';
    root.remove();
  };
};

export default mount;
