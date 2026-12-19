// Deep Sea Descent: five ocean zones on one master timeline, stepped by wheel, swipe, keys or buttons
import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';
import type { Mount } from '@/types.ts';
import { createLive } from '../../shared/live.ts';
import { bindInput } from './input.ts';
import { buildScene } from './scene.ts';
import { startSnow } from './snow.ts';
import { buildTimeline, type Readout } from './timeline.ts';
import { createTorch } from './torch.ts';
import { SEG, ZONES } from './zones.ts';
import './style.css';
import './style-ui.css';

gsap.registerPlugin(SplitText);

const LAST = ZONES.length - 1;

const mount: Mount = (el, { preview, signal }) => {
  const ui = buildScene(el, preview, preview ? 22 : el.clientWidth > 0 && el.clientWidth < 520 ? 28 : 40);
  const torch = createTorch(ui, preview, signal);
  const live = createLive();
  const read: Readout = { d: 0, t: 0 };

  let ctx: gsap.Context | undefined;
  let tl: gsap.core.Timeline | undefined;
  let move: gsap.core.Tween | undefined;
  let flakes: gsap.core.Tween[] = [];
  let idx = 0;
  let size = { w: 0, h: 0 };
  let resizeTimer = 0;
  let disposed = false;

  /** Moves the descent to zone i: a tween of the master timeline to that label, replacing any still running. */
  const go = (i: number): void => {
    idx = Math.max(0, Math.min(LAST, i));
    ui.setActive(idx);
    if (!tl) return;
    move?.kill();
    const dist = Math.abs(tl.time() - (tl.labels[`z${idx}`] ?? 0)) / SEG;
    if (dist === 0) return;
    // Per-input, so it is created outside the context and tracked
    move = live.add(tl.tweenTo(`z${idx}`, { duration: Math.min(5, Math.max(1, dist * 2.1)), ease: 'power2.inOut' }));
  };

  /** Lays out for the current size, then (re)builds the split titles, the snow, the torch and the timeline. */
  const assemble = (): void => {
    const w = el.clientWidth;
    const h = el.clientHeight;
    size = { w, h };
    const u = Math.min(1.5, Math.max(0.6, Math.min(w / 560, h / 320)));
    ui.root.dataset.narrow = w < 520 ? 'true' : 'false';
    ui.root.style.setProperty('--ds-u', String(u));
    move?.kill();
    ctx?.revert();
    ctx = gsap.context(() => {
      // Fonts are loaded by now, so the split is final and is done before the timeline reads the chars
      const chars = ui.heads.map((hd) => SplitText.create(hd.title, { type: 'chars', mask: 'chars' }).chars);
      flakes = startSnow(ui.snow, w, h);
      torch.build(w, h);
      tl = buildTimeline({ ui, chars, w, h, u, read, flow: (v) => flakes.forEach((f) => f.timeScale(v)) });
      tl.time(tl.labels[`z${idx}`] ?? 0, true);
    }, ui.root);
    ui.paint(read.d, read.t);
    ui.setActive(idx);
  };

  ui.setActive(0);
  ui.paint(ZONES[0]!.depth, ZONES[0]!.temp);

  let ro: ResizeObserver | undefined;
  void document.fonts.ready.then(() => {
    if (disposed) return;
    assemble();
    ro = new ResizeObserver(() => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (disposed || (el.clientWidth === size.w && el.clientHeight === size.h)) return;
        assemble();
      }, 120);
    });
    ro.observe(el);
  });

  let observer: ReturnType<typeof bindInput> | undefined;
  if (preview) {
    // Descends a zone every three seconds, then resurfaces. One loop, made outside the context
    // (its callbacks would otherwise file every tweenTo into it) and tracked by live.
    const loop = gsap.timeline({ repeat: -1, delay: 1.2 });
    [1, 2, 3, 4].forEach((z, n) => loop.call(() => go(z), [], n * 3));
    loop.call(() => go(0), [], 15).to({}, { duration: 0.01 }, 21);
    live.add(loop);
  } else {
    observer = bindInput(ui, signal, {
      step: (dir) => go(idx + dir),
      goTo: go,
      canMove: (dir) => (dir > 0 ? idx < LAST : idx > 0),
    });
  }

  return () => {
    disposed = true;
    window.clearTimeout(resizeTimer);
    move = undefined;
    live.kill();
    ctx?.revert();
    observer?.kill();
    ro?.disconnect();
    ui.root.remove();
  };
};

export default mount;
