// drawShape paints records onto an ordinary canvas
import { drawShape, pageBounds, Store, THEMES, type AssetRecord, type GeoId, type ShapeRecord, type ThemeId } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { loops, trail, wave } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

const COLS = 4;
const ROWS = 3;

const asset = (): AssetRecord => {
  const c = document.createElement('canvas');
  c.width = 80;
  c.height = 60;
  const g = c.getContext('2d');
  if (g) {
    const grad = g.createLinearGradient(0, 0, 80, 60);
    grad.addColorStop(0, '#12a67c');
    grad.addColorStop(1, '#f1ac4b');
    g.fillStyle = grad;
    g.fillRect(0, 0, 80, 60);
    g.fillStyle = 'rgba(255,255,255,0.85)';
    g.fillRect(14, 36, 52, 6);
  }
  return { id: 'asset:thumb', typeName: 'asset', src: c.toDataURL('image/png'), w: 80, h: 60 };
};

const rec = (type: ShapeRecord['type'], i: number, props: ShapeRecord['props'], rot = 0): ShapeRecord => ({
  id: `shape:thumb-${i}`,
  typeName: 'shape',
  type,
  x: 0,
  y: 0,
  rot,
  z: i,
  props,
});
const geo = (kind: GeoId, color: ShapeRecord['props']['color'], fill: string, i: number): ShapeRecord =>
  rec('geo', i, { geo: kind, w: 120, h: 90, color, size: 'm', dash: 'draw', fill, font: 'draw', label: '' });

const RECORDS: ShapeRecord[] = [
  geo('rectangle', 'blue', 'semi', 1),
  geo('ellipse', 'green', 'solid', 2),
  geo('star', 'yellow', 'solid', 3),
  geo('cloud', 'light-blue', 'pattern', 4),
  rec('arrow', 5, { dx: 120, dy: 40, bend: -22, color: 'red', size: 'm', dash: 'solid' }),
  rec('line', 6, { dx: 120, dy: -30, bend: 16, color: 'violet', size: 'm', dash: 'dashed' }),
  rec('draw', 7, { pts: trail(loops(150, 30, 3, 90), (t) => 0.3 + 0.6 * Math.sin(t * Math.PI)), color: 'orange', size: 'l', dash: 'draw', done: true }),
  rec('highlight', 8, { pts: trail(wave(130, 4, 1, 20)), color: 'light-green', size: 'l', done: true }),
  rec('text', 9, { text: 'drawShape', color: 'black', size: 'l', font: 'draw', autosize: true, scale: 1 }),
  rec('note', 10, { text: 'no editor here', color: 'yellow', size: 'm', font: 'draw', scale: 1 }, 0.06),
  rec('image', 11, { w: 120, h: 90, assetId: 'asset:thumb' }),
  geo('hexagon', 'violet', 'semi', 12),
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Hover a thumbnail to draw it as a ghost, the look the eraser gives a shape it is about to remove.' });
  const host = stage.pane();
  const dpr = window.devicePixelRatio || 1;
  const w = host.clientWidth || stage.width;
  const h = host.clientHeight || stage.height;
  const cv = document.createElement('canvas');
  cv.width = Math.round(w * dpr);
  cv.height = Math.round(h * dpr);
  cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
  host.append(cv);
  const g = cv.getContext('2d')!;

  // drawShape only needs a Store to look up image assets.
  const store = new Store();
  store.put(asset(), 'remote');
  let themeId: ThemeId = 'dark';
  let ghostAt = -1;
  let key = '';

  const paint = (force = false) => {
    const k = `${themeId}|${ghostAt}`;
    if (!force && k === key) return;
    key = k;
    const theme = THEMES[themeId];
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = theme.background;
    g.fillRect(0, 0, w, h);
    const cw = w / COLS;
    const ch = h / ROWS;
    for (const [i, shape] of RECORDS.entries()) {
      const cx = (i % COLS) * cw;
      const cy = Math.floor(i / COLS) * ch;
      const b = pageBounds(shape);
      const pad = Math.min(cw, ch) * 0.14;
      const s = Math.min((cw - pad * 2) / b.w, (ch - pad * 2 - 12) / b.h, 1.6);
      g.save();
      g.beginPath();
      g.rect(cx + 2, cy + 2, cw - 4, ch - 4);
      g.clip();
      g.fillStyle = themeId === 'dark' ? 'rgba(255,246,224,0.04)' : 'rgba(60,50,30,0.05)';
      g.fillRect(cx + 2, cy + 2, cw - 4, ch - 4);
      // The one call: a 2d context already in page space, a record, a theme and a store.
      g.translate(cx + cw / 2 - (b.x + b.w / 2) * s, cy + ch / 2 - 5 - (b.y + b.h / 2) * s);
      g.scale(s, s);
      drawShape(g, shape, { theme, store, zoom: s, ghost: i === ghostAt, onAssetLoad: () => paint(true) });
      g.restore();
      g.fillStyle = theme.colors.grey.stroke;
      g.font = `${Math.max(9, Math.round(ch * 0.08))}px ui-monospace, monospace`;
      g.textAlign = 'center';
      g.fillText(shape.type === 'geo' ? String(shape.props.geo) : shape.type, cx + cw / 2, cy + ch - 6);
    }
    stage.info(`drawShape(ctx, record, { theme: THEMES.${themeId}, store, zoom, ghost: ${ghostAt >= 0} })   ghost thumbnail: ${ghostAt >= 0 ? RECORDS[ghostAt]!.type : 'none'}`);
  };

  stage.select<ThemeId>('theme', {
    options: [{ value: 'dark', label: 'dark' }, { value: 'light', label: 'light' }],
    value: 'dark',
    onChange: (t) => { themeId = t; paint(); },
  });
  cv.addEventListener(
    'pointermove',
    (e) => {
      const r = cv.getBoundingClientRect();
      const col = Math.floor(((e.clientX - r.left) / r.width) * COLS);
      const row = Math.floor(((e.clientY - r.top) / r.height) * ROWS);
      ghostAt = row * COLS + col;
      paint();
    },
    { signal: stage.signal },
  );
  cv.addEventListener('pointerleave', () => { ghostAt = -1; paint(); }, { signal: stage.signal });
  paint(true);

  if (stage.preview) {
    // Cards: a ghost sweeps the thumbnails and the theme flips now and then.
    stage.frame((t) => {
      ghostAt = Math.floor(t / 650) % RECORDS.length;
      themeId = Math.floor(t / 5200) % 2 ? 'light' : 'dark';
      paint();
    });
  }

  return stage.dispose;
};

export default mount;
