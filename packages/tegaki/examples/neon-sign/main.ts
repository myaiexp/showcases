// A neon sign: a single-line pen font painted as glass tubes, two glows and a flicker on steps
import { glowPlugin, seededRandom, TegakiEngine, type TegakiPlugin } from 'tegaki/core';
import hersheyScript from 'tegaki/fonts/hershey-script';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const TUBE = '#ff4fd8';
const CORE = '#fff2fd';
const DIM = '#5a2350';

// Each stroke painted twice through `next`: the coloured tube, then a thin white-hot core.
const tube: TegakiPlugin = {
  name: 'tube',
  paint(s, next) {
    next({ ...s, style: s.style === DIM ? DIM : TUBE });
    if (s.style === DIM) return;
    const core = s.stroke.path.map((p) => ({ ...p, width: p.width * 0.35 }));
    next({ ...s, style: CORE, stroke: { ...s.stroke, path: core } });
  },
};

// Steps used purely as a clock: 240 drawings at 20 a second, and on each one a glyph or two
// goes dark. The same seed and step always pick the same glyphs, so the loop repeats exactly.
const flicker: TegakiPlugin = {
  name: 'flicker',
  steps: { count: 240, fps: 20, idle: true },
  paint: (s, next) => next({ ...s, style: seededRandom(s.stroke.seed, s.step)() < 0.06 ? DIM : s.style }),
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Hershey Script is a plotter font: its glyphs are pen strokes already.' });
  const container = stage.pane();
  container.style.fontSize = stage.preview ? '62px' : '132px';
  container.style.textAlign = 'center';
  // The wall behind the sign: dark bricks.
  container.parentElement!.style.background =
    'repeating-linear-gradient(0deg, #120d14 0 2px, transparent 2px 34px), repeating-linear-gradient(90deg, #120d14 0 2px, transparent 2px 68px), #1d1620';

  stage.own(
    new TegakiEngine(container, {
      text: 'Open late',
      font: hersheyScript,
      time: { mode: 'uncontrolled', speed: 0.9, loop: true, loopGap: 2.5 },
      pressure: 0,
      // Listed in order: flicker picks a style, tube paints with it, then two glows light the ink.
      plugins: [
        flicker,
        tube,
        glowPlugin({ radius: 0.05, color: '#ff9cf0' }),
        glowPlugin({ radius: 0.22, color: TUBE }),
      ],
    }),
  );

  stage.say('paint → two passes, steps → flicker, glowPlugin × 2');
  return stage.dispose;
};

export default mount;
