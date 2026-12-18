// Orrery: a brass clockwork orrery. One master timeline is the drive; every wheel, planet and moon is a function of its time.
import { animate, createScope, createTimer, stagger, svg, utils } from 'animejs';
import type { JSAnimation } from 'animejs';
import type { Mount } from '@/types.ts';
import { DRIVE_MS, EPOCH, PLANETS, YEAR_MS } from './data.ts';
import { createDrive } from './drive.ts';
import { buildHud, type Hud } from './hud.ts';
import { bindInput } from './input.ts';
import { buildScene, layout, type Metrics } from './scene.ts';
import './style.css';
import './hud.css';

const wrapTime = (t: number): number => ((t % DRIVE_MS) + DRIVE_MS) % DRIVE_MS;

const mount: Mount = (el, { preview, signal }) => {
  const root = document.createElement('div');
  root.className = 'stage';
  if (!preview) root.tabIndex = 0;
  root.setAttribute('data-preview', String(preview));
  el.append(root);
  const scene = buildScene(root);
  const hud: Hud | null = preview ? null : buildHud(root);

  let metrics: Metrics = layout(scene, el.clientWidth || 560, el.clientHeight || 320, preview);
  const fit = (): void => {
    metrics = layout(scene, el.clientWidth || 560, el.clientHeight || 320, preview);
    render();
  };

  // The state everything is a function of: the drive time, the playback rate, the camera
  let t = YEAR_MS * 0.35;
  const rate = { v: preview ? 1.6 : 1 };
  const pace = { v: 1 }; // 1 running, 0 paused: eased like the rate
  const cam: Record<string, number> = Object.fromEntries(PLANETS.map((_, i) => [`w${i}`, 0]));
  const frame = { ox: 0, oy: 0, scale: 1, cx: 0, cy: 0 };
  let held = false;
  let focused: number | null = null;
  const drive = createDrive(scene);

  /** The camera: each planet's weight pulls the view toward it and zooms in, so switching focus blends. */
  const render = (): void => {
    const m = Math.min(el.clientWidth || 560, el.clientHeight || 320);
    let cx = 0;
    let cy = 0;
    let extra = 0;
    scene.bodies.forEach((b, i) => {
      const w = cam[`w${i}`]!;
      if (w < 0.0005) return;
      const p = drive.at(b, t);
      cx += w * p.x;
      cy += w * p.y;
      extra += w * (utils.clamp((0.1 * m) / (b.data.r * metrics.s0), 2.2, 6.5) - 1);
    });
    const scale = metrics.s0 * (1 + extra);
    Object.assign(frame, { ox: metrics.ox, oy: metrics.oy, scale, cx, cy });
    scene.world.setAttribute('transform', `translate(${metrics.ox.toFixed(1)} ${metrics.oy.toFixed(1)}) scale(${scale.toFixed(4)}) translate(${(-cx).toFixed(2)} ${(-cy).toFixed(2)})`);
    scene.bodies.forEach(b => b.hit.setAttribute('r', String(Math.max(b.data.r + 6, 22 / scale))));
    const years = t / YEAR_MS;
    const label = `Anno ${EPOCH + Math.floor(years)} · day ${Math.floor((years % 1) * 365) + 1}`;
    if (hud && hud.date.textContent !== label) hud.date.textContent = label;
    const year = String(EPOCH + Math.floor(years));
    if (scene.dialYear.textContent !== year) scene.dialYear.textContent = year;
  };

  const setTime = (next: number): void => {
    t = wrapTime(next);
    drive.tl.seek(t);
    render();
  };

  // Transient animations live outside the scope, one handle per channel, and are reverted on cleanup
  let camAnim: JSAnimation | null = null;
  let rateAnim: JSAnimation | null = null;
  let paceAnim: JSAnimation | null = null;
  let nudgeAnim: JSAnimation | null = null;
  let plateAnim: JSAnimation | null = null;
  let linesAnim: JSAnimation | null = null;
  let backAnim: JSAnimation | null = null;
  let wrapAnim: JSAnimation | null = null;
  let wrapping = false;
  let paused = false;

  /** Reaching either end of the drive is a fade to dark, a seek to the other end, and a fade back: no snap. */
  const wrapOver = (to: number): void => {
    wrapping = true;
    const gears = scene.svg.querySelector<SVGElement>('.gears')!;
    const veil = { o: 1 };
    let swapped = false;
    wrapAnim?.cancel();
    wrapAnim = animate(veil, {
      o: [{ to: 0, duration: 300, ease: 'inQuad' }, { to: 1, duration: 300, ease: 'outQuad' }],
      onUpdate: self => {
        if (!swapped && self.currentTime >= 300) {
          swapped = true;
          setTime(to);
        }
        scene.world.style.opacity = String(veil.o);
        scene.dial.style.opacity = String(veil.o);
        gears.style.opacity = String(veil.o * 0.5);
      },
      onComplete: () => {
        wrapping = false;
      },
    });
  };

  const focus = (index: number | null): void => {
    focused = index;
    camAnim?.cancel();
    camAnim = animate(cam, {
      ...Object.fromEntries(PLANETS.map((_, i) => [`w${i}`, index === i ? 1 : 0])),
      duration: 1300,
      ease: 'inOutCubic',
    });
    if (!hud) return;
    root.dataset.focus = index === null ? '' : PLANETS[index]!.id;
    plateAnim?.cancel();
    linesAnim?.cancel();
    if (index === null) {
      plateAnim = animate(hud.plate, { opacity: 0, duration: 260, ease: 'outQuad', onComplete: () => utils.set(hud.plate, { visibility: 'hidden' }) });
    } else {
      hud.show(index);
      utils.set(hud.plate, { visibility: 'visible' });
      plateAnim = animate(hud.plate, { opacity: [0, 1], duration: 300, ease: 'outQuad' });
      // The plate's lines reveal one after another
      linesAnim = animate(hud.plateLines, { opacity: [0, 1], translateY: [18, 0], delay: stagger(110, { start: 160 }), duration: 650, ease: 'outCubic' });
    }
    backAnim?.cancel();
    backAnim = animate(hud.back, { opacity: index === null ? 0 : 1, duration: 300, ease: 'outQuad' });
    hud.back.tabIndex = index === null ? -1 : 0;
  };

  const speed = (target: number): void => {
    if (paused) togglePause();
    rateAnim?.cancel();
    rateAnim = animate(rate, { v: target, duration: 1100, ease: 'inOutSine' });
    hud?.markSpeed(target);
  };
  const togglePause = (): void => {
    paused = !paused;
    root.dataset.paused = String(paused);
    paceAnim?.cancel();
    paceAnim = animate(pace, { v: paused ? 0 : 1, duration: 800, ease: 'inOutSine' });
  };
  const nudge = (years: number): void => {
    nudgeAnim?.cancel();
    const proxy = { v: t };
    nudgeAnim = animate(proxy, { v: t + years * YEAR_MS, duration: 650, ease: 'outCubic', onUpdate: () => setTime(proxy.v) });
  };

  const scope = createScope({ root: el });
  scope.add(() => {
    drive.tl.seek(t);
    render();
    // The orbits engrave themselves, then the bodies settle in
    animate(svg.createDrawable(scene.rings), { draw: ['0 0', '0 1'], duration: 1800, delay: stagger(140), ease: 'inOutQuad' });
    animate(scene.bodies.map(b => b.g), { opacity: [0, 1], duration: 900, delay: stagger(140, { start: 700 }), ease: 'outQuad' });
    animate(scene.dial, { opacity: [0, 1], duration: 900, delay: 400, ease: 'outQuad' });

    // The clock: advances the drive by the frame time, scaled by the eased rate
    let last = performance.now();
    createTimer({
      duration: 1000,
      loop: true,
      onUpdate: () => {
        const now = performance.now();
        const dt = Math.min(now - last, 100);
        last = now;
        if (!held && !wrapping && dt > 0) {
          const next = t + dt * rate.v * pace.v;
          if (next < 0 || next >= DRIVE_MS) wrapOver(wrapTime(next));
          else {
            t = next;
            drive.tl.seek(t);
          }
        }
        render();
      },
    });

    // Preview: no input, so it tours the planets by itself
    if (preview) {
      const stops: (number | null)[] = [2, null, 4, null, 3, null, 5, null];
      let step = 0;
      createTimer({ duration: 3800, loop: true, onLoop: () => focus(stops[step++ % stops.length]!) });
    }
  });

  if (hud) {
    hud.markSpeed(1);
    hud.plate.style.visibility = 'hidden';
    hud.back.style.opacity = '0';
    hud.back.addEventListener('click', () => focus(null), { signal });
    hud.speeds.forEach(b => b.addEventListener('click', () => speed(Number(b.dataset.rate)), { signal }));
    bindInput({
      scene, root, metrics: () => metrics, at: drive.at,
      toWorld: (px, py) => ({ x: (px - frame.ox) / frame.scale + frame.cx, y: (py - frame.oy) / frame.scale + frame.cy }),
      time: () => t, setTime, hold: on => { held = on; }, focus, focused: () => focused,
      speed, togglePause, nudge,
    }, signal);
  }

  const ro = new ResizeObserver(fit);
  ro.observe(el);

  return () => {
    ro.disconnect();
    scope.revert();
    drive.tl.revert();
    [camAnim, rateAnim, paceAnim, nudgeAnim, plateAnim, linesAnim, backAnim, wrapAnim].forEach(a => a?.revert());
    root.remove();
  };
};

export default mount;
