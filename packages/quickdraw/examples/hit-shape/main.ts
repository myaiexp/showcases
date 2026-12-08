// hitShape tests a point against shapes on our own canvas
import { drawShape, hitShape, pageBounds, Store, THEMES, type ShapeRecord } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { sampleBoard } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

const VIEW = { x: -10, y: -10, w: 660, h: 400 };
const theme = THEMES.dark;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the pointer over the canvas: every shape hitShape accepts is boxed in orange. The tolerance is in page px.' });
  const host = stage.pane();
  const dpr = window.devicePixelRatio || 1;
  const w = host.clientWidth || stage.width;
  const h = host.clientHeight || stage.height;
  const cv = document.createElement('canvas');
  cv.width = Math.round(w * dpr);
  cv.height = Math.round(h * dpr);
  cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;cursor:crosshair';
  host.append(cv);
  const g = cv.getContext('2d')!;
  const scale = Math.min(w / VIEW.w, h / VIEW.h);
  const ox = (w - VIEW.w * scale) / 2 - VIEW.x * scale;
  const oy = (h - VIEW.h * scale) / 2 - VIEW.y * scale;

  const store = new Store();
  // highlights go under the ink, like the editor's own draw order
  const shapes: ShapeRecord[] = sampleBoard().sort((a, b) => Number(b.type === 'highlight') - Number(a.type === 'highlight') || a.z - b.z);
  let tol = 8;
  let at: { x: number; y: number } | null = null;

  const paint = () => {
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = theme.background;
    g.fillRect(0, 0, w, h);
    g.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * ox, dpr * oy);
    for (const s of shapes) drawShape(g, s, { theme, store, zoom: scale });
    const hits: ShapeRecord[] = [];
    if (at) {
      for (const s of shapes) if (hitShape(s, at.x, at.y, tol, store)) hits.push(s);
      g.lineWidth = 2 / scale;
      g.strokeStyle = '#ff9f43';
      for (const s of hits) {
        const b = pageBounds(s);
        g.strokeRect(b.x - 4, b.y - 4, b.w + 8, b.h + 8);
      }
      // the tolerance as a ring around the probe point
      g.beginPath();
      g.arc(at.x, at.y, Math.max(tol, 1.5 / scale), 0, Math.PI * 2);
      g.fillStyle = hits.length ? 'rgba(255,159,67,0.35)' : 'rgba(255,246,224,0.18)';
      g.fill();
      g.strokeStyle = hits.length ? '#ff9f43' : 'rgba(255,246,224,0.6)';
      g.stroke();
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    const where = at ? `(${Math.round(at.x)}, ${Math.round(at.y)})` : '(no pointer)';
    stage.info(`hitShape(shape, ${where}, tol ${tol})\naccepted by: ${hits.length ? hits.map((s) => s.type).join(', ') : 'nothing'}`);
    if (stage.preview) stage.say(`hitShape ${where}: ${hits.length ? hits.map((s) => s.type).join(', ') : 'none'}`);
  };

  stage.slider('tolerance', { min: 0, max: 40, step: 1, value: tol, format: (v) => `${v} px`, onInput: (v) => { tol = v; paint(); } });
  cv.addEventListener(
    'pointermove',
    (e) => {
      const r = cv.getBoundingClientRect();
      at = { x: ((e.clientX - r.left) / r.width) * w, y: ((e.clientY - r.top) / r.height) * h };
      at = { x: (at.x - ox) / scale, y: (at.y - oy) / scale };
      paint();
    },
    { signal: stage.signal },
  );
  cv.addEventListener('pointerleave', () => { at = null; paint(); }, { signal: stage.signal });
  paint();

  if (stage.preview) {
    // A probe wanders on its own in cards.
    stage.frame((t) => {
      const u = t / 1000;
      at = { x: 320 + Math.sin(u * 0.55) * 290 + Math.sin(u * 1.7) * 18, y: 190 + Math.sin(u * 0.9 + 0.6) * 150 };
      tol = 8 + 6 * Math.sin(u * 0.8);
      paint();
    });
  }

  return stage.dispose;
};

export default mount;
