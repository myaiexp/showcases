// Word Breakout: the paragraph is the wall; every word you break reflows the rest
import type { Mount } from '@/types.ts';
import { loadFonts } from '../../shared/fonts.ts';
import { Game } from './game.ts';
import { paint } from './paint.ts';
import { attachInput, buildHud } from './ui.ts';
import './style.css';

const mount: Mount = async (el, { preview, signal }) => {
  await loadFonts();
  if (signal.aborted) return () => {};

  const root = document.createElement('div');
  root.className = 'wb-root';
  const canvas = document.createElement('canvas');
  root.append(canvas);
  el.append(root);
  const c = canvas.getContext('2d')!;
  const measure = (text: string, font: string): number => {
    c.font = font;
    return c.measureText(text).width;
  };
  const g = new Game(measure);
  let paused = false;
  let dpr = 1;
  let raf = 0;
  let last = 0;
  let idle = 0; // preview: seconds in ready / over before the autopilot acts

  const draw = (): void => {
    paint(c, g, dpr, paused, preview);
    hud.update(g, paused);
  };
  const frame = (now: number): void => {
    raf = 0;
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    if (preview) autopilot(dt);
    g.step(dt);
    draw();
    if (!paused) raf = requestAnimationFrame(frame);
  };
  const run = (): void => {
    if (raf || paused) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  };
  const togglePause = (): void => {
    if (g.phase === 'over') return;
    paused = !paused;
    if (paused) {
      cancelAnimationFrame(raf);
      raf = 0;
      draw();
    } else run();
  };
  const restart = (): void => {
    paused = false;
    g.restart();
    run();
  };

  /** Preview player: follows the ball a little late, launches and restarts by itself. */
  function autopilot(dt: number): void {
    const target = g.ball.x + Math.sin(g.clock / 420) * g.paddle.w * 0.4;
    const move = (target - g.paddle.x) * Math.min(1, dt * 5); // eased, so it trails the ball
    const cap = g.w * 0.8 * dt;
    g.setPaddle(g.paddle.x + Math.max(-cap, Math.min(cap, move)));
    if (g.phase === 'ready' || g.phase === 'over') {
      idle += dt;
      if (idle > (g.phase === 'over' ? 2 : 0.7)) {
        idle = 0;
        g.launch();
      }
    } else idle = 0;
  }

  const hud = buildHud(root, preview ? null : { pause: togglePause, restart });

  const layout = (): void => {
    const w = el.clientWidth;
    const h = el.clientHeight;
    if (w === 0 || h === 0 || (w === g.w && h === g.h)) return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    g.resize(w, h);
    draw();
  };
  g.restart();
  layout();
  const ro = new ResizeObserver(layout);
  ro.observe(el);

  let detach = (): void => {};
  if (!preview) {
    root.tabIndex = 0;
    detach = attachInput(root, canvas, g, togglePause, () => {
      if (paused) draw();
    });
  }
  run();

  return () => {
    cancelAnimationFrame(raf);
    raf = 0;
    paused = true;
    ro.disconnect();
    detach();
    root.remove();
  };
};

export default mount;
