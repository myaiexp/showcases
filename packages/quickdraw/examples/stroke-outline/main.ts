// strokeOutline turns raw pointer points into a filled ink polygon
import { strokeOutline, THEMES } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { loops, trail } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

const PAGE = { w: 600, h: 230 }; // the page-space window the stroke lives in
const theme = THEMES.dark;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 380, hint: 'Drag on the canvas to write with your own points; the outline updates as you go.' });
  const host = stage.pane();
  const dpr = window.devicePixelRatio || 1;
  const w = host.clientWidth || stage.width;
  const h = host.clientHeight || stage.height;
  const cv = document.createElement('canvas');
  cv.width = Math.round(w * dpr);
  cv.height = Math.round(h * dpr);
  cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:crosshair';
  host.append(cv);
  const g = cv.getContext('2d')!;
  const scale = Math.min(w / PAGE.w, h / PAGE.h);
  const ox = (w - PAGE.w * scale) / 2;
  const oy = (h - PAGE.h * scale) / 2;

  const opts = { size: 12, thinning: 0.55, streamline: 0.32, simulate: true, taper: true };
  let realPressure = true;
  // The sample: a looping signature. Real pressure swells in the middle; flat 0.5 means "no reading".
  const sample = (real: boolean) => trail(loops(480, 80, 5, 170).map(([x, y]) => [x + 60, y + 135] as const), real ? (t) => 0.15 + 0.8 * Math.sin(t * Math.PI) ** 1.3 : () => 0.5);
  let mine: number[] | null = null;
  let flat = false; // a hand-drawn stroke carries a flat 0.5 from a mouse

  const paint = () => {
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = theme.background;
    g.fillRect(0, 0, w, h);
    g.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * ox, dpr * oy);
    const pts = mine ?? sample(realPressure);
    // the raw trail: a thin centerline and a dot per sample
    g.strokeStyle = 'rgba(255,246,224,0.25)';
    g.lineWidth = 1 / scale;
    g.beginPath();
    for (let i = 0; i < pts.length; i += 3) (i ? g.lineTo(pts[i]!, pts[i + 1]!) : g.moveTo(pts[i]!, pts[i + 1]!));
    g.stroke();
    // the ink: one filled polygon
    const out = strokeOutline(pts, opts);
    g.fillStyle = theme.colors['light-blue'].stroke;
    g.beginPath();
    for (let i = 0; i < out.length; i += 2) (i ? g.lineTo(out[i]!, out[i + 1]!) : g.moveTo(out[i]!, out[i + 1]!));
    g.closePath();
    g.fill();
    g.fillStyle = theme.colors.yellow.stroke;
    for (let i = 0; i < pts.length; i += 3) {
      g.beginPath();
      g.arc(pts[i]!, pts[i + 1]!, 1.6 / scale + 0.5, 0, Math.PI * 2);
      g.fill();
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    const line = `strokeOutline(pts, { size: ${opts.size.toFixed(1)}, thinning: ${opts.thinning.toFixed(2)}, streamline: ${opts.streamline.toFixed(2)}, simulate: ${opts.simulate}, taper: ${opts.taper} })`;
    stage.info(`${line}\n${pts.length / 3} input points -> ${out.length / 2} outline points${flat || !realPressure ? '   (no pressure: width follows speed)' : ''}`);
    if (stage.preview) stage.say(`size ${opts.size.toFixed(1)}, thinning ${opts.thinning.toFixed(2)}`);
  };

  const slider = (label: string, key: 'size' | 'thinning' | 'streamline', min: number, max: number, step: number) =>
    stage.slider(label, { min, max, step, value: opts[key], onInput: (v) => { opts[key] = v; paint(); } });
  slider('size', 'size', 1, 40, 0.5);
  slider('thinning', 'thinning', -0.9, 0.95, 0.05);
  slider('streamline', 'streamline', 0, 0.9, 0.02);
  stage.toggle('simulate', { checked: true, onChange: (on) => { opts.simulate = on; paint(); } });
  stage.toggle('taper', { checked: true, onChange: (on) => { opts.taper = on; paint(); } });
  stage.toggle('sample has pressure', { checked: true, onChange: (on) => { realPressure = on; paint(); } });
  stage.button('Back to the sample', { onClick: () => { mine = null; paint(); } });

  // Your own stroke: canvas points back to page space, with the pointer's pressure.
  const at = (e: PointerEvent): [number, number] => {
    const r = cv.getBoundingClientRect();
    return [(e.clientX - r.left - ox) / scale, (e.clientY - r.top - oy) / scale];
  };
  let drawing = false;
  const addPoint = (e: PointerEvent) => {
    const [x, y] = at(e);
    mine!.push(x, y, e.pointerType === 'mouse' ? 0.5 : e.pressure || 0.5);
    flat = e.pointerType === 'mouse';
    paint();
  };
  cv.addEventListener('pointerdown', (e) => { drawing = true; mine = []; cv.setPointerCapture(e.pointerId); addPoint(e); }, { signal: stage.signal });
  cv.addEventListener('pointermove', (e) => { if (drawing) addPoint(e); }, { signal: stage.signal });
  cv.addEventListener('pointerup', () => { drawing = false; }, { signal: stage.signal });

  if (stage.preview) {
    // The card has no input: breathe size and thinning so the ink visibly reshapes.
    stage.frame((t) => {
      opts.size = 10 + 8 * Math.sin(t / 900);
      opts.thinning = 0.5 + 0.45 * Math.sin(t / 1500 + 1);
      paint();
    });
  } else paint();

  return stage.dispose;
};

export default mount;
