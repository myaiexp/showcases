// cm.scaleOrdinal: a short range repeats; values not in the domain give `unknown`
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';

const PALETTE = ['#5eead4', '#7dd3fc', '#c4b5fd', '#f9a8d4', '#fcd34d'];
const NAMES = ['ash', 'birch', 'cedar', 'elm', 'fir', 'gum', 'holly', 'iroko', 'juniper', 'koa', 'larch', 'maple'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 340 });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  let colours = 2;
  let manual = false;
  slider(stage, 'range length', 1, 5, 1, colours, (v) => {
    colours = v;
    manual = true;
  });
  stage.every(1800, () => {
    if (!manual) colours = (colours % 5) + 1;
  });

  // The domain holds ten of the twelve names.
  const domain = NAMES.filter((n) => n !== 'gum' && n !== 'larch');
  const cols = 4;
  const tw = width / cols;
  const th = height / 3;

  stage.loop(() => {
    const scale = cm.scaleOrdinal(domain, PALETTE.slice(0, colours), { unknown: '#2a3140' });
    root.append(cm.clear, { fill: INK });
    const tiles = root.data(NAMES);
    tiles.append(cm.rect, { x: (_, i) => (i % cols) * tw + 3, y: (_, i) => Math.floor(i / cols) * th + 3, width: tw - 6, height: th - 6, fill: (n) => scale(n) });
    tiles.append(cm.text, {
      text: (n) => n,
      x: (_, i) => (i % cols) * tw + tw / 2,
      y: (_, i) => Math.floor(i / cols) * th + th / 2,
      fill: (n) => (domain.includes(n) ? INK : '#9aa4b2'),
      fontSize: stage.preview ? 11 : 15,
      fontFamily: 'monospace',
      textAlign: 'center',
      textBaseline: 'middle',
    });
    if (!stage.preview) stage.say(`range length ${colours}; gum and larch are not in the domain`);
    root.render();
  });

  return stage.dispose;
};

export default mount;
