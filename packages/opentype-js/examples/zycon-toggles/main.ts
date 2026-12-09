// Zycon's T1–T4 axes toggle an icon between states: variation: { T1: 1 }
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, INK } from '../../shared/stage.ts';

const ICONS = ['☀', '\u{1F989}', '\u{1F590}', '⬤'];
const AXES = ['T1', 'T2', 'T3', 'T4'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each icon is drawn with the toggles that are on set to 1. Not every icon uses every toggle.' });
  const font = opentype.parse(await fontFile('Zycon'));
  const on = [false, false, false, false];

  const render = () => {
    const c = stage.ctx;
    stage.clear();
    const variation: Record<string, number> = {};
    AXES.forEach((a, i) => (variation[a] = on[i] ? 1 : 0));
    const cell = stage.width / ICONS.length;
    const size = Math.min(cell * 0.8, stage.height * 0.55);
    ICONS.forEach((icon, i) => {
      const x = cell * i + (cell - font.getAdvanceWidth(icon, size)) / 2;
      const path = font.getPath(icon, x, stage.height / 2 + size * 0.3, size, { variation });
      path.fill = INK;
      path.draw(c);
    });
    c.font = `${stage.preview ? 11 : 14}px ui-monospace, monospace`;
    c.textAlign = 'center';
    c.fillStyle = ACCENT;
    c.fillText(`variation: ${JSON.stringify(variation).replace(/"/g, '')}`, stage.width / 2, stage.height - 18);
  };

  render();
  if (stage.preview) {
    stage.every(900, (i) => {
      on.fill(false);
      const k = i % 6;
      if (k < 4) on[k] = true;
      else if (k === 4) on.fill(true);
      render();
    });
  }
  AXES.forEach((a, i) => stage.toggle(a, { checked: on[i]!, onChange: (v) => ((on[i] = v), render()) }));
  return stage.dispose;
};

export default mount;
