// localBounds against pageBounds on rotating shapes
import { drawShape, localBounds, pageBounds, Store, THEMES, type ShapeRecord } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const VIEW = { w: 580, h: 380 };
const theme = THEMES.dark;

// Four shapes with their centers on a 2 by 2 grid; x and y are the top-left, so rot swings them about the middle.
const base = (id: string, type: ShapeRecord['type'], cx: number, cy: number, w: number, h: number, props: ShapeRecord['props']): ShapeRecord => ({
  id: `shape:pb-${id}`,
  typeName: 'shape',
  type,
  x: cx - w / 2,
  y: cy - h / 2,
  rot: 0,
  z: 1,
  props,
});
const SHAPES: ShapeRecord[] = [
  base('rect', 'geo', 150, 100, 170, 80, { geo: 'rectangle', w: 170, h: 80, color: 'blue', size: 'm', dash: 'draw', fill: 'semi', font: 'draw', label: '' }),
  base('star', 'geo', 430, 100, 120, 120, { geo: 'star', w: 120, h: 120, color: 'yellow', size: 'm', dash: 'draw', fill: 'semi', font: 'draw', label: '' }),
  base('arrow', 'arrow', 150, 280, 150, 40, { dx: 150, dy: 40, bend: 0, color: 'red', size: 'm', dash: 'solid' }),
  base('text', 'text', 430, 280, 130, 48, { text: 'rotate', color: 'green', size: 'l', font: 'draw', autosize: true, scale: 1 }),
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Dashed blue: localBounds (never turns). Solid orange: pageBounds (grows as the shape turns).' });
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
  const scale = Math.min(w / VIEW.w, h / VIEW.h);
  const ox = (w - VIEW.w * scale) / 2;
  const oy = (h - VIEW.h * scale) / 2;
  const store = new Store();

  let angle = 0;
  let spin = true;
  let showLocal = true;
  let showPage = true;

  const paint = () => {
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = theme.background;
    g.fillRect(0, 0, w, h);
    g.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * ox, dpr * oy);
    const lines: string[] = [];
    for (const [i, s0] of SHAPES.entries()) {
      // Every shape turns at its own pace, so the boxes tell different stories.
      const shape: ShapeRecord = { ...s0, rot: angle * (i % 2 ? -0.8 : 1) * (1 + i * 0.15) };
      drawShape(g, shape, { theme, store, zoom: scale });
      const lb = localBounds(shape);
      const pb = pageBounds(shape);
      if (showLocal) {
        g.setLineDash([6 / scale, 5 / scale]);
        g.lineWidth = 1.6 / scale;
        g.strokeStyle = theme.colors['light-blue'].stroke;
        g.strokeRect(shape.x + lb.x, shape.y + lb.y, lb.w, lb.h);
      }
      if (showPage) {
        g.setLineDash([]);
        g.lineWidth = 2 / scale;
        g.strokeStyle = '#ff9f43';
        g.strokeRect(pb.x, pb.y, pb.w, pb.h);
      }
      lines.push(`${String(s0.props.geo ?? s0.type).padEnd(9)} rot ${shape.rot.toFixed(2).padStart(5)}   local ${Math.round(lb.w)}x${Math.round(lb.h)}   page ${Math.round(pb.w)}x${Math.round(pb.h)}`);
    }
    g.setLineDash([]);
    g.setTransform(1, 0, 0, 1, 0, 0);
    stage.info(lines.join('\n'));
  };

  const turn = stage.slider('rotation', { min: 0, max: 6.28, step: 0.01, value: 0, format: (v) => `${v.toFixed(2)} rad`, onInput: (v) => { spin = false; autoToggle?.set(false); angle = v; paint(); } });
  const autoToggle = stage.toggle('spin', { checked: true, onChange: (on) => (spin = on) });
  stage.toggle('localBounds', { checked: true, onChange: (on) => { showLocal = on; paint(); } });
  stage.toggle('pageBounds', { checked: true, onChange: (on) => { showPage = on; paint(); } });
  stage.say('localBounds stays put, pageBounds follows the turn');

  stage.frame((_, dt) => {
    if (!spin) return;
    angle = (angle + dt * 0.7) % (Math.PI * 2);
    turn?.set(angle);
    paint();
  });
  paint();

  return stage.dispose;
};

export default mount;
