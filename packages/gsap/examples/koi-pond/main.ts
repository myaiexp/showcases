// Koi Pond: four koi swim MotionPath routes, tap the water to feed them, drag the lily pads about
import { gsap } from 'gsap';
import type { Mount } from '@/types.ts';
import { createLive } from '../../shared/live.ts';
import { createCaustics } from './caustics.ts';
import { createFeeder } from './feeding.ts';
import { makePond, pullIn, randomIn, reach } from './geometry.ts';
import { createKoi } from './koi.ts';
import { createPads } from './pads.ts';
import { PATTERNS } from './patterns.ts';
import { createFloor } from './pond-art.ts';
import { createReeds } from './reeds.ts';
import { sv } from './svg.ts';
import { createSwim } from './swim.ts';
import './style.css';

const mount: Mount = (el, { preview, signal }) => {
  const stage = document.createElement('div');
  stage.className = 'stage';
  el.append(stage);

  // Routes, gulps, ripples and drifts are made in callbacks, outside the context, and tracked in live
  const live = createLive();
  const ctx = gsap.context(() => {}, el);
  let pond = makePond(el.clientWidth || 560, el.clientHeight || 320);
  const getPond = (): typeof pond => pond;

  const floor = createFloor(stage);
  const caustics = createCaustics(stage, ctx, getPond);
  const life = sv('svg', { class: 'life' }, stage);
  const koiLayer = sv('g', {}, life);
  const fxLayer = sv('g', {}, life);
  const padLayer = sv('g', {}, life);
  const reedLayer = sv('g', {}, life);

  const kois = PATTERNS.map((pat) => createKoi(koiLayer, pat));
  ctx.add(() => kois.forEach((k) => k.startFlap()));
  const swim = createSwim(getPond, live);
  const hint = preview ? null : Object.assign(document.createElement('div'), { className: 'hint', textContent: 'tap the water to feed' });
  const feeder = createFeeder(fxLayer, live, kois, swim, getPond, () => hint && live.add(gsap.to(hint, { opacity: 0, duration: 1.4 })));
  swim.onFree = (k) => feeder.claimFor(k);
  const pads = createPads(padLayer, ctx, live, !preview);
  const reeds = createReeds(reedLayer, ctx);

  // One frame loop for every body segment: no tween is created per frame
  const tick = (_t: number, ms: number): void => {
    const dt = Math.min(ms, 50) / 1000;
    for (const k of kois) k.tick(dt);
  };
  gsap.ticker.add(tick);

  const bodyLen = (): number => gsap.utils.clamp(40, 112, pond.u * 0.42);
  const seat = (k: (typeof kois)[number], x: number, y: number, deg: number): void => k.place(x, y, deg, bodyLen() * k.size);

  let ready = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  /** After a resize has stopped: pellets go, the koi are re-seated inside the new pond and set on new routes. */
  const settle = (): void => {
    feeder.clear();
    for (const k of kois) {
      const at = pullIn(pond, gsap.getProperty(k.proxy, 'x') as number, gsap.getProperty(k.proxy, 'y') as number, 0.75);
      k.route?.kill();
      gsap.set(k.pulse, { scale: 1 });
      seat(k, at.x, at.y, k.heading);
      swim.start(k);
    }
  };

  const fit = (): void => {
    const w = el.clientWidth;
    const h = el.clientHeight;
    if (!(w > 0 && h > 0)) return;
    pond = makePond(w, h);
    for (const s of [floor.svg, life]) s.setAttribute('viewBox', `0 0 ${w} ${h}`);
    floor.paint(pond);
    caustics.layout(pond);
    reeds.layout(pond);
    pads.layout(pond);
    stage.classList.toggle('compact', w < 560);
    if (!ready) {
      ready = true;
      for (const k of kois) {
        const at = randomIn(pond, 0.6);
        seat(k, at.x, at.y, gsap.utils.random(0, 360));
        swim.start(k);
      }
    } else {
      clearTimeout(timer);
      timer = setTimeout(settle, 160);
    }
  };
  fit();
  const ro = new ResizeObserver(fit);
  ro.observe(el);

  const feedAt = (x: number, y: number): void => feeder.tap(x, y);
  const feedRandom = (): void => {
    const at = randomIn(pond, 0.72);
    feedAt(at.x, at.y);
  };

  if (preview) {
    // One repeating timeline, created outside the context so what its callback starts isn't kept by it
    live.add(gsap.timeline({ repeat: -1, delay: 1.4 }).call(feedRandom, [], 0).to({}, { duration: 4.8 }));
  } else {
    const on = (t: EventTarget, type: string, fn: (e: Event) => void): void => t.addEventListener(type, fn, { signal });
    if (hint) stage.append(hint);
    const button = document.createElement('button');
    button.className = 'feed';
    button.type = 'button';
    button.textContent = 'feed';
    stage.append(button);
    on(button, 'click', feedRandom);

    on(life, 'pointerdown', (e) => {
      const pe = e as PointerEvent;
      if ((pe.target as Element).closest('.pad')) return;
      const r = life.getBoundingClientRect();
      const x = pe.clientX - r.left;
      const y = pe.clientY - r.top;
      if (reach(pond, x, y) <= 0.97) feedAt(x, y);
    });
    // Keys belong to the piece while it has focus; a press anywhere inside focuses it
    el.tabIndex = 0;
    el.style.outline = 'none';
    on(el, 'pointerdown', () => el.focus({ preventScroll: true }));
    on(el, 'keydown', (e) => {
      const k = e as KeyboardEvent;
      if (k.metaKey || k.ctrlKey || k.altKey || k.key.toLowerCase() !== 'f') return;
      if ((k.target as Element).closest('button')) return;
      feedRandom();
      k.preventDefault();
    });
  }

  return () => {
    clearTimeout(timer);
    live.kill();
    ctx.revert();
    gsap.ticker.remove(tick);
    ro.disconnect();
    el.removeAttribute('tabindex');
    el.style.outline = '';
    stage.remove();
  };
};

export default mount;
