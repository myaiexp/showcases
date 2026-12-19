// Groove: poems pressed into a spinning record; scratch it, change the pressing, flip the side
import type { Mount } from '@/types.ts';
import { loadFonts, SERIF } from '../../shared/fonts.ts';
import { SIDES } from './data.ts';
import { armPosition, fitSize, planSide, radiusAt, type Plan, type Spec } from './deck.ts';
import { fitLabel } from './label.ts';
import { bakeRecord, drawFrame, type Scene } from './paint.ts';
import { attachScratch, buildBar, DENSITY, TRACKING } from './ui.ts';
import './style.css';

const TAU = Math.PI * 2;
const SPIN = 0.9; // rad/s: a calm "33\u2153", slow enough to read the grooves
const SPIN_PREVIEW = 2.4;
const FRICTION = 1.1; // seconds for a fling to settle back to speed
const STYLUS_ANGLE = -0.62;
const font = (px: number): string => `400 ${px}px ${SERIF}`;
const TINT = ['#bf4527', '#1f6c76'];

const mount: Mount = async (el, { preview, signal }) => {
  await loadFonts();
  if (signal.aborted) return () => {};

  const root = document.createElement('div');
  root.className = 'gv-root';
  const canvas = document.createElement('canvas');
  const now = document.createElement('div');
  now.className = 'gv-now';
  root.append(canvas, now);
  el.append(root);
  const g = canvas.getContext('2d')!;

  let side = 0;
  let track = 0;
  let t = 0; // revolutions into the current track
  let rot = 0;
  let omega = 0;
  let paused = false;
  let dragging = false;
  let turn = 0;
  let density = DENSITY.value;
  let tracking = TRACKING.value;
  let w = 0, h = 0, dpr = 1;
  let cx = 0, cy = 0, R = 0, labelR = 0;
  let pivot: [number, number] = [0, 0];
  let plan: Plan | null = null;
  let bitmap: HTMLCanvasElement | null = null;
  let dirty = true; // needs a re-press
  let redraw = true;
  let labelKey = '';
  let label: Scene['label'] = { fit: { size: 8, lineHeight: 9, lines: [], fits: true }, caption: '' };
  let raf = 0;
  let last = performance.now();

  const spec = (): Spec => ({ R, labelR, ls: tracking, gap: 0.34, font });
  const target = (): number => (paused ? 0 : preview ? SPIN_PREVIEW : SPIN);

  const bar = preview
    ? null
    : buildBar(root, {
        onFlip: () => setSide(1 - side),
        onTrack: (i) => setTrack(i),
        onPlay() {
          paused = !paused;
          bar?.setPaused(paused);
        },
        onDensity(v) {
          density = v;
          dirty = true;
        },
        onTracking(v) {
          tracking = v;
          dirty = true;
        },
      });

  function setTrack(i: number): void {
    track = i;
    t = 0;
    labelKey = '';
    redraw = true;
    bar?.setTrack(i);
    const p = SIDES[side]!.tracks[i]!;
    now.textContent = `${p.id} \u00b7 ${p.title}`.toUpperCase();
  }
  function setSide(s: number): void {
    side = s;
    bar?.setSide(s);
    dirty = true;
    setTrack(0);
  }

  /** Re-press: fit the size, set every ring, bake the bitmap. */
  const repress = (): void => {
    if (R < 30) return;
    const sp = spec();
    const size = Math.max(7, fitSize(SIDES, sp) - (preview ? 0 : density));
    plan = planSide(SIDES[side]!, size, sp);
    bitmap = bakeRecord(plan.tracks, R, labelR, font(size), tracking, dpr);
    labelKey = '';
    redraw = true;
  };

  const layout = (): void => {
    const nw = el.clientWidth;
    const nh = el.clientHeight;
    if (nw === 0 || nh === 0 || (nw === w && nh === h)) return;
    w = nw;
    h = nh;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const room = h - (bar ? bar.bar.offsetHeight : 0) - 10;
    R = Math.floor(Math.min(w - 16, room) / 2);
    cx = w / 2;
    cy = 5 + room / 2;
    labelR = Math.max(24, Math.round(R * 0.34));
    pivot = [Math.min(w - 16, cx + R * 1.12), Math.max(16, cy - R * 1.05)];
    dirty = true;
  };

  const frame = (ms: number): void => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, Math.max(0.001, (ms - last) / 1000));
    last = ms;
    if (dirty) {
      dirty = false;
      repress();
    }
    if (!plan || !bitmap) return;
    const before = rot;
    if (dragging) {
      omega += (turn / dt - omega) * 0.5;
      rot += turn;
      turn = 0;
    } else {
      omega += (target() - omega) * (1 - Math.exp(-dt / FRICTION));
      rot += omega * dt;
    }
    if (!redraw && !dragging && Math.abs(omega) < 1e-3) return;
    redraw = false;
    const rings = plan.tracks[track]!.rings;
    const n = rings.length;
    t = Math.max(0, t + (rot - before) / TAU);
    rot %= TAU;
    if (t >= n) {
      setTrack(preview || track < 2 ? (track + 1) % 3 : 0);
      return;
    }
    const pos = armPosition(t, n);
    const idx = Math.round(pos);
    const key = `${side}.${track}.${idx}.${labelR}.${plan.size}`;
    if (key !== labelKey) {
      labelKey = key;
      label = {
        fit: fitLabel(rings[idx]!.text, font, labelR),
        caption: `SIDE ${SIDES[side]!.name} \u00b7 ${plan.tracks[track]!.id}`,
      };
    }
    drawFrame(g, {
      w, h, dpr, cx, cy, R, labelR, bitmap, rot,
      stylusAngle: STYLUS_ANGLE,
      stylusR: radiusAt(rings, pos),
      ringR: rings[idx]!.radius,
      ringPitch: plan.size * 1.38,
      pivot, label, tint: TINT[side]!, on: !paused,
    });
  };

  setSide(0);
  layout();
  const ro = new ResizeObserver(layout);
  ro.observe(el);
  if (preview) omega = SPIN_PREVIEW;
  raf = requestAnimationFrame(frame);

  let detach = (): void => {};
  if (!preview) {
    root.tabIndex = 0;
    const key = (e: KeyboardEvent): void => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLButtonElement) return;
      if (e.key === ' ') {
        e.preventDefault();
        paused = !paused;
        bar?.setPaused(paused);
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        setTrack((track + (e.key === 'ArrowRight' ? 1 : 2)) % 3);
      }
    };
    const focus = (): void => root.focus({ preventScroll: true });
    root.addEventListener('keydown', key);
    root.addEventListener('pointerdown', focus);
    const stop = attachScratch(canvas, {
      disc: () => ({ x: cx, y: cy, r: R }),
      onGrab() {
        dragging = true;
        turn = 0;
      },
      onTurn(d) {
        turn += d;
      },
      onRelease() {
        dragging = false;
        omega = Math.max(-25, Math.min(25, omega));
      },
    });
    detach = () => {
      stop();
      root.removeEventListener('keydown', key);
      root.removeEventListener('pointerdown', focus);
    };
  }

  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    detach();
    root.remove();
  };
};

export default mount;
