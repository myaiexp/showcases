// Spring Type: a passage whose words sit on springs and chase Pretext's targets
import { measureNaturalWidth, prepareWithSegments, type PreparedTextWithSegments } from '@chenglou/pretext';
import type { Mount } from '@/types.ts';
import { loadFonts, SERIF } from '../../shared/fonts.ts';
import { PASSAGES } from './passages.ts';
import { Springs } from './springs.ts';
import { wordTargets, type Align } from './targets.ts';
import { createBar, createHandle, ALIGNS } from './ui.ts';
import './style.css';

/** The width rule sits this far right of the column, so its grip never covers a line's last letter. */
const HANDLE_GAP = 14;

const mount: Mount = async (el, { preview, signal }) => {
  await loadFonts();
  if (signal.aborted) return () => {};

  const root = document.createElement('div');
  root.className = 'st-root';
  const stage = document.createElement('div');
  stage.className = 'st-stage';
  const layer = document.createElement('div');
  layer.className = 'st-words';
  const caption = document.createElement('div');
  caption.className = 'st-caption';
  stage.append(layer, caption);
  root.append(stage);
  el.append(root);

  const springs = new Springs(layer);
  const cache = new Map<string, PreparedTextWithSegments>();
  const prepared = (text: string, font: string, ls: number): PreparedTextWithSegments => {
    const key = `${font}|${ls}|${text}`;
    let p = cache.get(key);
    if (!p) {
      if (cache.size > 256) cache.clear();
      p = prepareWithSegments(text, font, { letterSpacing: ls });
      cache.set(key, p);
    }
    return p;
  };

  let pass = 0;
  let align: Align = 'justify';
  let tracking = 0;
  let u = preview ? 0.7 : 0.85; // column width as a fraction of its allowed range
  let size = { w: 0, h: 0 };
  let fs = 0;
  let lh = 0;
  let pad = 0;
  let p: PreparedTextWithSegments | null = null;
  let font = '';
  let colMin = 0;
  let colMax = 0;
  let origin = { x: 0, y: 0 };
  let block = { w: 0, h: 0 };
  let entered = false;
  let rafId = 0;
  let last = 0;
  let captionText = '';

  const handle = preview ? null : createHandle(stage, (sx) => {
    u = Math.min(1, Math.max(0, (sx - HANDLE_GAP - origin.x - colMin) / Math.max(1, colMax - colMin)));
    relayout();
  });
  const bar = preview ? null : createBar(root, { align, tracking }, {
    align: (a) => {
      align = a;
      relayout();
    },
    tracking: (px) => {
      tracking = px;
      prepare(false);
    },
    next: () => {
      pass = (pass + 1) % PASSAGES.length;
      prepare(true);
    },
  });

  /** Re-prepares for the stage size, the tracking or a new passage; the only place prepare runs. */
  function prepare(replace: boolean): void {
    if (size.w === 0 || size.h === 0) return;
    pad = Math.round(Math.min(56, Math.max(14, size.w * 0.05)));
    const text = PASSAGES[pass]!.text;
    fs = Math.round(Math.min(40, Math.max(12, Math.min(size.w / 26, size.h / 11))));
    for (;;) {
      lh = Math.round(fs * 1.45);
      font = `400 ${fs}px ${SERIF}`;
      p = prepared(text, font, tracking);
      colMax = Math.max(60, Math.min(size.w - pad * 2 - 16, Math.ceil(measureNaturalWidth(p))));
      const longest = p.segments.reduce((m, s, i) => (p!.kinds[i] === 'text' ? Math.max(m, p!.widths[i]! + tracking) : m), 0);
      colMin = Math.min(colMax, Math.max(fs * 6, longest));
      const h = wordTargets(p, colMax * 0.6, lh, 'left', tracking).height;
      if (h <= size.h - pad * 2 - (preview ? 14 : 0) || fs <= 11) break;
      fs -= 1;
    }
    layer.style.font = font;
    layer.style.lineHeight = `${lh}px`;
    layer.style.letterSpacing = `${tracking}px`;
    springs.half = { x: fs * 1.4, y: lh / 2 };
    springs.radius = Math.max(56, fs * 4.2);
    relayout(replace || !entered);
  }

  /** New targets from the prepared text; words spring to them (or enter, when `replace`). */
  function relayout(replace = false): void {
    if (!p) return;
    const w = colMin + (colMax - colMin) * u;
    const t = wordTargets(p, w, lh, align, tracking);
    block = { w, h: t.height };
    origin = { x: preview ? Math.max(pad, (size.w - w) / 2) : pad, y: Math.max(pad * 0.6, (size.h - t.height) / 2) };
    const targets = t.words.map((word) => ({ text: word.text, x: word.x + origin.x, y: word.y + origin.y }));
    if (replace) springs.replace(targets, size.h * 0.25);
    else springs.retarget(targets);
    entered = true;
    handle?.place(origin.x + w + HANDLE_GAP, origin.y - 10, origin.y + t.height + 10);
    const label = `${ALIGNS.find((a) => a.id === align)!.label} · ${Math.round(w)} px · ${Math.round(t.height / lh)} lines · ${PASSAGES[pass]!.title}`;
    if (label !== captionText) caption.textContent = captionText = label;
    wake();
  }

  function frame(t: number): void {
    rafId = 0;
    const dt = Math.min(1 / 30, Math.max(0.001, (t - last) / 1000));
    last = t;
    if (preview) drive(t);
    const busy = springs.step(dt);
    if ((busy || preview) && rafId === 0) rafId = requestAnimationFrame(frame);
  }
  function wake(): void {
    if (rafId === 0 && !signal.aborted) {
      last = performance.now();
      rafId = requestAnimationFrame(frame);
    }
  }

  // The preview has no input: every two seconds the column snaps to a new width, and the alignment
  // changes every other step. Steps, not a continuous sweep, so the words arrive and settle in view.
  const WIDTHS = [0.95, 0.5, 0.8, 0.35, 0.65];
  let step = -1;
  function drive(t: number): void {
    const k = Math.floor(t / 2000);
    if (k === step) return;
    step = k;
    align = ALIGNS[Math.floor(k / 2) % ALIGNS.length]!.id;
    u = WIDTHS[k % WIDTHS.length]!;
    relayout();
  }

  const measure = (): void => {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    if (w === 0 || h === 0 || (w === size.w && h === size.h)) return;
    size = { w, h };
    prepare(false);
  };
  measure();
  const ro = new ResizeObserver(measure);
  ro.observe(stage);

  // Pointer pushes words while it is over the stage (mouse hover, or a touch held down).
  const toStage = (e: PointerEvent): { x: number; y: number } => {
    const r = stage.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const onMove = (e: PointerEvent): void => {
    springs.setPointer(toStage(e));
    wake();
  };
  const onUp = (e: PointerEvent): void => {
    if (e.pointerType !== 'mouse') onLeave();
  };
  const onLeave = (): void => {
    springs.setPointer(null);
    wake();
  };
  if (!preview) {
    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerleave', onLeave);
    stage.addEventListener('pointercancel', onLeave);
    stage.addEventListener('pointerup', onUp);
  }

  return () => {
    cancelAnimationFrame(rafId);
    rafId = 0;
    ro.disconnect();
    stage.removeEventListener('pointermove', onMove);
    stage.removeEventListener('pointerleave', onLeave);
    stage.removeEventListener('pointercancel', onLeave);
    stage.removeEventListener('pointerup', onUp);
    handle?.destroy();
    bar?.destroy();
    springs.dispose();
    root.remove();
    cache.clear();
  };
};

export default mount;
