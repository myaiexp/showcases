// A bounds hook: reserve canvas room for what an overlay paints outside the ink
import { expandBox, type TegakiPlugin, TegakiEngine, unionBoxes } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// A soft yellow disc at the pen that started last, bigger than the canvas's own margin.
function halo(reserve: boolean): TegakiPlugin {
  return {
    name: reserve ? 'halo-with-bounds' : 'halo-without-bounds',
    bounds: reserve ? ({ strokes, fontSize }) => expandBox(unionBoxes(strokes.map((s) => s.path.bounds())), fontSize * 1.3) : undefined,
    overlay({ ctx, frame, fontSize }) {
      const pen = frame.strokes.findLast((s) => s.head)?.head;
      if (!pen) return;
      const r = fontSize * 1.2;
      const glow = ctx.createRadialGradient(pen.x, pen.y, 0, pen.x, pen.y, r);
      glow.addColorStop(0, 'rgba(255, 224, 120, 0.95)');
      glow.addColorStop(1, 'rgba(255, 224, 120, 0.2)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(pen.x, pen.y, r, 0, Math.PI * 2);
      ctx.fill();
    },
  };
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Left: the halo is sliced off in straight lines where the canvas ends. Right: bounds() made the canvas big enough. Drag the time.' });

  const engines = [false, true].map((reserve) => {
    const box = stage.pane({ label: reserve ? 'with bounds()' : 'no bounds()' });
    box.style.fontSize = stage.preview ? '36px' : '84px';
    return stage.own(new TegakiEngine(box, { text: 'halo', font: caveat, time: 0, plugins: [halo(reserve)] }));
  });
  const seek = (share: number): void => engines.forEach((e) => e.update({ time: share * e.duration }));

  seek(0.45);
  stage.slider('time', { min: 0, max: 1, step: 0.01, value: 0.45, format: (v) => `${Math.round(v * 100)}%`, onInput: seek });
  // A card has no slider: sweep the time instead.
  if (stage.preview) stage.frame((t) => seek(0.15 + 0.7 * (0.5 - 0.5 * Math.cos(t / 1200))));

  stage.say('bounds: ({ strokes, fontSize }) => expandBox(…)');
  return stage.dispose;
};

export default mount;
