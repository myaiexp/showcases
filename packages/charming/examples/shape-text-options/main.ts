// cm.text: align, baseline, size, family and weight around a marked point
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';
import { select, slider } from '../../shared/controls.ts';

const ALIGN = ['start', 'center', 'end'] as const;
const BASE = ['top', 'middle', 'bottom'] as const;
const FAMILY = ['sans-serif', 'serif', 'monospace'] as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 380, hint: 'Change a control: the crosshair stays at (x, y), the text moves around it.' });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const state = { align: 'center' as (typeof ALIGN)[number], base: 'middle' as (typeof BASE)[number], family: 'sans-serif' as (typeof FAMILY)[number], weight: 'bold', size: stage.preview ? 44 : 72 };
  select(stage, 'textAlign', ALIGN, (v) => (state.align = v), state.align);
  select(stage, 'textBaseline', BASE, (v) => (state.base = v), state.base);
  select(stage, 'fontFamily', FAMILY, (v) => (state.family = v), state.family);
  select(stage, 'fontWeight', ['normal', 'bold'] as const, (v) => (state.weight = v), 'bold');
  slider(stage, 'fontSize', 20, 110, 2, state.size, (v) => (state.size = v));

  let n = 0;
  stage.every(800, () => {
    n++;
    if (!stage.preview) return;
    state.align = ALIGN[n % 3]!;
    state.base = BASE[Math.floor(n / 3) % 3]!;
    state.family = FAMILY[Math.floor(n / 9) % 3]!;
  });

  stage.loop(() => {
    root.append(cm.clear, { fill: INK });
    root.append(cm.link, { x: 0, y: height / 2, x1: width, y1: height / 2, stroke: '#3a4352' });
    root.append(cm.link, { x: width / 2, y: 0, x1: width / 2, y1: height, stroke: '#3a4352' });
    root.append(cm.text, {
      text: 'Charming',
      x: width / 2,
      y: height / 2,
      fontSize: state.size,
      fontFamily: state.family,
      fontWeight: state.weight,
      textAlign: state.align,
      textBaseline: state.base,
      fill: '#5eead4',
      stroke: '#e6edf3',
      strokeWidth: 1,
    });
    root.append(cm.circle, { x: width / 2, y: height / 2, r: 4, fill: '#fcd34d' });
    stage.say(`textAlign: "${state.align}"  textBaseline: "${state.base}"  ${state.family}`);
    root.render();
  });

  return stage.dispose;
};

export default mount;
