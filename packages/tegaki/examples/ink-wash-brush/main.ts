// An ink-wash brush: each stroke painted as a soft bleed plus bristles split off with offsetPath
import { offsetPath, TegakiEngine, taperPlugin, type TegakiPlugin } from 'tegaki/core';
import kleeOne from 'tegaki/fonts/klee-one';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const BRISTLES = 7;

// One stroke becomes a wash and a brush of bristles, each a parallel path through `next`.
const inkWash: TegakiPlugin = {
  name: 'ink-wash',
  paint(s, next) {
    const { path } = s.stroke;
    const rand = s.random(s.stroke.id);

    // The wash: the whole stroke wider and faint, as ink bleeding into the paper.
    const bleed = path.map((p) => ({ ...p, width: p.width * 1.5 }));
    next({ ...s, style: 'rgba(20, 22, 30, 0.12)', stroke: { ...s.stroke, path: bleed } });

    // The bristles: thin parallel paths across the stroke's width, some drier than others.
    for (let i = 0; i < BRISTLES; i++) {
      const across = (i / (BRISTLES - 1) - 0.5) * 0.8; // from one edge of the ink to the other
      const dry = rand();
      const bristle = offsetPath(path, (p) => p.width * across).map((p) => ({
        ...p,
        width: p.width * (0.18 + 0.12 * rand()) * (1 - Math.abs(across) * 0.6),
      }));
      next({ ...s, style: `rgba(15, 16, 22, ${0.45 + 0.45 * (1 - dry)})`, stroke: { ...s.stroke, path: bristle } });
    }
  },
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each stroke is a wide faint wash plus seven bristles, offset across the ink’s own width.' });
  const container = stage.pane({ paper: true });
  container.style.fontSize = stage.preview ? '100px' : '170px';
  container.style.textAlign = 'center';
  container.parentElement!.style.background = 'radial-gradient(ellipse at 50% 40%, #f7f0de, #e7dcc2)';

  stage.own(
    new TegakiEngine(container, {
      text: '書道',
      font: kleeOne,
      time: { mode: 'uncontrolled', loop: true, loopGap: 2, speed: 0.9 },
      // Taper first, so the bristles thin out at the ends of each stroke too.
      plugins: [taperPlugin({ startLength: 0.1, endLength: 0.35 }), inkWash],
    }),
  );

  stage.say('paint → next() × 8: offsetPath bristles + a wash');
  return stage.dispose;
};

export default mount;
