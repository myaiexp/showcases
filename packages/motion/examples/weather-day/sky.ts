// The scene: sky colours, sun and moon on their arcs, parallax clouds, rain, and a skyline whose windows light after dusk
import { mapValue, motionValue, styleEffect, transformValue, wrap, type MotionValue } from 'motion';
import type { Live } from '../../shared/live.ts';
import { seeded } from '@/random.ts';
import { clamp, cloudX, moonAt, sunAt } from './logic.ts';
import type { State } from './state.ts';

const CLOUDS = [
  { k: 1.5, top: 14, speed: 1, start: 0.1, depth: 0.5, thr: 0.1 },
  { k: 1.0, top: 27, speed: 2, start: 0.55, depth: 0.9, thr: 0.25 },
  { k: 2.1, top: 5, speed: 1, start: 0.8, depth: 0.3, thr: 0.45 },
  { k: 1.2, top: 34, speed: 3, start: 0.3, depth: 1.1, thr: 0.6 },
  { k: 1.7, top: 20, speed: 2, start: 0.9, depth: 0.7, thr: 0.75 },
] as const;

// Day colours by hour: the sky at its top and at the horizon, tints for the sun, clouds and haze.
const H = [0, 4.5, 6, 7.5, 12, 17, 19, 20.5, 24];
const TOP = ['#070b1f', '#0b1233', '#3a4a8c', '#5f9be0', '#2f7fe0', '#3d82d6', '#4a4f9c', '#1c2150', '#070b1f'];
const HORIZON = ['#14204a', '#1f2b5c', '#f08a5d', '#f7c9a0', '#9fd2f5', '#cfe0ee', '#f2915a', '#7a4b7f', '#14204a'];
const CLOUD_TONE = ['#3a4468', '#3a4468', '#f3c3ae', '#ffffff', '#ffffff', '#ffffff', '#f6b99c', '#4a4a76', '#3a4468'];
const HAZE = ['#0e1424', '#0e1424', '#6d7482', '#7d8896', '#7d8896', '#7d8896', '#6d6a7a', '#0e1424', '#0e1424'];
const BACK = ['#10183a', '#161f45', '#5c4a6e', '#7c8fab', '#7f98b6', '#7388a8', '#5a4670', '#1a1f4a', '#10183a'];
const FRONT = ['#080c20', '#0c1130', '#2c2848', '#3c4c68', '#3d526f', '#364a68', '#2a2444', '#0e1232', '#080c20'];
const WINDOWS_ON = [0, 3.5, 6, 19, 21, 22.5, 24];
const WINDOWS_LEVEL = [0.85, 0.5, 0, 0, 0.85, 1, 0.85];

export interface Sky {
  /** How many windows are lit, for tests of the lighting order. */
  litWindows(): number;
}

const el = (cls: string, parent: HTMLElement, html = ''): HTMLElement => {
  const e = document.createElement('div');
  e.className = cls;
  e.innerHTML = html;
  parent.append(e);
  return e;
};

/** Builds the layers into `host` and binds each to the hour and the weather. */
export function buildSky(host: HTMLElement, s: State, live: Live): Sky {
  const vals: MotionValue<any>[] = [];
  const keep = <T extends MotionValue<any>>(v: T): T => (vals.push(v), v);
  live.onDispose(() => vals.forEach((v) => v.destroy()));
  const fx = (target: Element | Element[], map: Record<string, MotionValue<any>>): void => live.onDispose(styleEffect(target as HTMLElement, map));
  const tone = (stops: number[], colours: string[]): MotionValue<string> => keep(mapValue(s.hour, stops, colours));
  const rand = seeded(77);

  host.innerHTML = '';
  const top = el('wd-sky-top', host);
  const horizon = el('wd-sky-hor', host);
  fx(top, { backgroundColor: tone(H, TOP) });
  fx(horizon, { backgroundColor: tone(H, HORIZON) });

  // Stars: a fixed scatter, brighter the darker the sky and hidden behind cloud.
  const stars = el('wd-stars', host, Array.from({ length: 30 }, () => {
    const size = 1 + Math.floor(rand() * 2.4);
    return `<i style="left:${(rand() * 100).toFixed(1)}%;top:${(rand() * 52).toFixed(1)}%;width:${size}px;height:${size}px;opacity:${(0.4 + rand() * 0.6).toFixed(2)}"></i>`;
  }).join(''));
  const night = keep(mapValue(s.hour, [0, 4.5, 6.4, 19.6, 21, 24], [1, 1, 0, 0, 1, 1]));
  fx(stars, { opacity: keep(transformValue(() => night.get() * (1 - clamp(s.weather('cover') * 1.4, 0, 1)))) });

  // Sun and moon ride arcs that are plain functions of the hour; the horizon sits at 26% above the scene's floor.
  const sun = el('wd-sun', host);
  const moon = el('wd-moon', host);
  const arcX = (across: number): number => (across - 0.5) * s.width.get() * 0.86;
  const arcY = (elevation: number): number => -elevation * s.height.get() * 0.5;
  fx(sun, {
    x: keep(transformValue(() => arcX(sunAt(s.hour.get()).across))),
    y: keep(transformValue(() => arcY(sunAt(s.hour.get()).elevation))),
    color: tone([0, 5.8, 7.5, 12, 16.5, 19.6, 24], ['#ff9a5a', '#ff9a5a', '#ffe08a', '#fff6c8', '#ffe08a', '#ff8f5a', '#ff8f5a']),
    opacity: keep(transformValue(() => 1 - s.weather('cover') * 0.75)),
  });
  fx(moon, {
    x: keep(transformValue(() => arcX(moonAt(s.hour.get()).across))),
    y: keep(transformValue(() => arcY(moonAt(s.hour.get()).elevation))),
    opacity: keep(transformValue(() => 1 - clamp(s.weather('cover') * 1.1, 0, 0.85))),
  });

  // Clouds: each loops across at its own speed, shifts with the swipe by its depth, and fades in as cover passes its threshold.
  const phase = keep(motionValue(0));
  live.slot('sky:drift').animate(phase, [0, 1], { duration: 70, ease: 'linear', repeat: Infinity });
  const cloudTone = tone(H, CLOUD_TONE);
  CLOUDS.forEach((c) => {
    const cloud = el('wd-cloud', host);
    cloud.style.setProperty('--k', String(c.k));
    cloud.style.top = `${c.top}%`;
    const w = (): number => (s.height.get() / 100) * c.k * 18;
    fx(cloud, {
      x: keep(transformValue(() => cloudX(phase.get(), c.speed, c.start, s.width.get(), w(), s.shift.get(), c.depth))),
      opacity: keep(transformValue(() => clamp((s.weather('cover') - c.thr) * 3.2, 0, 0.94))),
      color: cloudTone,
    });
  });

  // Overcast haze over everything above the skyline, and two rain layers of falling streaks.
  const haze = el('wd-haze', host);
  fx(haze, { backgroundColor: tone(H, HAZE), opacity: keep(transformValue(() => clamp(s.weather('cover') * 0.55 + s.weather('rain') * 0.15, 0, 0.7))) });
  const fall = keep(motionValue(0));
  // The streak loop writes styles every frame, so it runs only while there is rain to see.
  const rainAmount = keep(transformValue(() => s.weather('rain')));
  let falling: { stop(): void } | undefined;
  const rainLoop = (): void => {
    const on = rainAmount.get() > 0.001;
    if (on && !falling) falling = live.slot('sky:rain').animate(fall, [0, 1], { duration: 0.5, ease: 'linear', repeat: Infinity });
    else if (!on && falling) {
      falling.stop();
      falling = undefined;
    }
  };
  live.onDispose(rainAmount.on('change', rainLoop));
  ([['far', 0.5, 48, 2], ['near', 0.85, 90, 3]] as const).forEach(([name, strength, tile, speed]) => {
    const layer = el(`wd-rain wd-rain-${name}`, host);
    fx(layer, {
      opacity: keep(transformValue(() => clamp(s.weather('rain') * 1.4, 0, 1) * strength)),
      backgroundPosition: keep(transformValue(() => `${wrap(0, 1, fall.get() * speed) * -tile * 0.27}px ${wrap(0, 1, fall.get() * speed) * tile}px`)),
    });
  });

  rainLoop();

  // Skyline: a haze-tinted back row and a darker front row with lit windows, switched on in a fixed random order.
  const city = el('wd-city', host);
  const back = el('wd-bl wd-back', city);
  const front = el('wd-bl wd-front', city);
  for (let i = 0; i < 10; i++) el('wd-b', back).style.cssText = `height:${30 + rand() * 60}%;flex:${0.7 + rand()}`;
  const windows: HTMLElement[] = [];
  for (let i = 0; i < 8; i++) {
    const b = el('wd-b', front);
    const rows = 3 + Math.floor(rand() * 4);
    b.style.cssText = `height:${34 + rows * 9}%;flex:${0.9 + rand() * 0.8}`;
    b.innerHTML = Array.from({ length: rows * 3 }, () => '<i></i>').join('');
    windows.push(...(Array.from(b.children) as HTMLElement[]));
  }
  for (let i = windows.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [windows[i], windows[j]] = [windows[j]!, windows[i]!];
  }
  fx(back, { color: tone(H, BACK) });
  fx(front, { color: tone(H, FRONT) });
  let lit = 0;
  const level = keep(mapValue(s.hour, WINDOWS_ON, WINDOWS_LEVEL));
  const light = (): void => {
    const want = Math.round(level.get() * windows.length);
    // Only the windows between the old and new count change, so a frame costs nothing when the level holds.
    for (let i = lit; i < want; i++) windows[i]!.dataset.on = '1';
    for (let i = lit - 1; i >= want; i--) delete windows[i]!.dataset.on;
    lit = want;
  };
  live.onDispose(level.on('change', light));
  light();

  return { litWindows: () => lit };
}
