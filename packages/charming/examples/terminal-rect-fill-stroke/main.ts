// Terminal rect: fill and stroke take cells ({ ch, fg, bg }) instead of colours
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const SHADES = ['░', '▒', '▓', '█'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360 });
  const cols = 60;
  const rows = 20;
  // Fit the grid to the pane: a cell is about 0.62 em wide and 1.3 em tall.
  const fontSize = Math.min(20, Math.floor(Math.min(stage.width / (cols * 0.62), stage.height / (rows * 1.3))));
  const renderer = stage.own(cm.terminal({ cols, rows, fontSize }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());
  stage.say('fill  |  stroke  |  fill + stroke');

  stage.loop((t) => {
    const shade = SHADES[Math.floor(t * 2) % SHADES.length]!;
    const w = Math.round(14 + 3 * Math.sin(t * 2));
    const h = Math.round(10 + 2 * Math.cos(t * 2));
    root.append(cm.clear, { fill: '#10131c' });
    root.append(cm.rect, { x: 3, y: 4, width: w, height: h, fill: { ch: shade, fg: '#ff9f43' } });
    root.append(cm.rect, { x: 23, y: 4, width: w, height: h, stroke: { ch: '+', fg: '#54a0ff' } });
    root.append(cm.rect, {
      x: 43,
      y: 4,
      width: w,
      height: h,
      fill: { ch: '.', fg: '#10ac84', bg: '#06302a' },
      stroke: { ch: '#', fg: '#ffffff' },
    });
    root.render();
  }, 12);

  return stage.dispose;
};

export default mount;
