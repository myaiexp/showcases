// stroke.path (after plugins) against stroke.rawPath (as the bundle has it), under variationPlugin
import { type TegakiPlugin, TegakiEngine, variationPlugin } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const rawTrace: TegakiPlugin = {
  name: 'raw-path-trace',
  overlay({ ctx, frame }) {
    ctx.strokeStyle = '#27d3ff';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 4]);
    for (const s of frame.strokes) {
      if (s.state === 'pending') continue;
      ctx.beginPath();
      // Only the part the pen has drawn: rawPath slice up to the same progress.
      s.rawPath.slice(0, s.progress).points.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
      ctx.stroke();
    }
  },
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Cyan dashes are rawPath, solid ink is path. At amount 0 they coincide; each glyph strays on its own as the amount grows.' });
  const box = stage.pane();
  box.style.fontSize = stage.preview ? '54px' : '120px';

  const engine = stage.own(
    new TegakiEngine(box, {
      text: 'Raw',
      font: caveat,
      time: { mode: 'uncontrolled', loop: true, loopGap: 1 },
      plugins: [variationPlugin({ amount: 2 }), rawTrace],
    }),
  );
  stage.slider('variation amount', { min: 0, max: 2, step: 0.05, value: 2, onInput: (amount) => engine.update({ plugins: [variationPlugin({ amount }), rawTrace] }) });

  stage.say('stroke.path (solid)  vs  stroke.rawPath (dashed)');
  return stage.dispose;
};

export default mount;
