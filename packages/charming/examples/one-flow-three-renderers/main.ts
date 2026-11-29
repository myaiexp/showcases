// One flow, three renderers: the same bar drawing on Canvas, WebGL and the ASCII terminal
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const N = 24;

/**
 * The drawing, written once: N bars bouncing like an equalizer in a W×H space. Only the units
 * differ (pixels, or cells on the terminal) and what a fill is (a colour, or a terminal cell).
 */
function equalizer(root: cm.Flow, t: number, W: number, H: number, fill: (i: number) => unknown): void {
  const step = W / N;
  const level = (i: number): number => 0.15 + 0.85 * Math.abs(Math.sin(t * 1.7 + i * 0.45) * Math.cos(t * 0.6 + i * 0.13));
  root
    .data(Array.from({ length: N }, (_, i) => i))
    .append(cm.rect, {
      x: (i) => i * step,
      y: (i) => H * (1 - level(i)),
      width: Math.max(1, step * 0.8),
      height: (i) => H * level(i),
      fill: (i) => fill(i),
    });
  root.render();
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300 });
  const w = Math.floor((stage.width - 16) / 3);
  const h = stage.preview ? 150 : 220;
  const hue = (i: number): string => `hsl(${190 + i * 6}, 85%, 60%)`;

  const row = document.createElement('div');
  row.style.cssText = `display:flex;gap:8px;align-items:center;width:${stage.width}px;height:${stage.height}px;justify-content:center`;
  stage.show(row);

  const canvas = stage.own(cm.canvas({ width: w, height: h, dpi: stage.dpi }));
  const webgl = stage.own(cm.webgl({ width: w, height: h, dpi: stage.dpi }));
  const terminal = stage.own(cm.terminal({ width: w, height: h, fontSize: stage.preview ? 8 : 11 }));
  const { width: cols, height: rows } = terminal._props;

  const flows = [canvas, webgl, terminal].map((r) => cm.flow().renderer(r));
  for (const [r, label] of [[canvas, 'cm.canvas'], [webgl, 'cm.webgl'], [terminal, 'cm.terminal']] as const) {
    const col = document.createElement('figure');
    col.style.cssText = 'margin:0;display:flex;flex-direction:column;align-items:center;gap:6px;font:11px ui-monospace,monospace;color:#9aa4b2';
    col.append(r.node(), label);
    row.append(col);
  }

  stage.loop((t) => {
    const [c, g, term] = flows as [cm.Flow, cm.Flow, cm.Flow];
    c.append(cm.clear, { fill: '#15181f' });
    equalizer(c, t, w, h, hue);
    g.append(cm.clear, { fill: 'black' });
    equalizer(g, t, w, h, hue);
    // The terminal's space is its grid of cells, and a fill is a cell: a character and colours.
    term.append(cm.clear, { fill: 'black' });
    equalizer(term, t, cols, rows, (i) => ({ ch: '█', fg: hue(i) }));
  }, 30);

  return stage.dispose;
};

export default mount;
