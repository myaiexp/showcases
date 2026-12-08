// An outline plugin: the clip mask is reshaped by the same wave that geometry applies to the ink
import { type TegakiPlugin, TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const lift = (x: number, fontSize: number): number => Math.sin(x / (fontSize * 0.45)) * fontSize * 0.1;

function wave(withOutline: boolean): TegakiPlugin {
  return {
    name: withOutline ? 'wave-with-outline' : 'wave-geometry-only',
    // The ink moves up and down along x...
    geometry: (path, ctx) => path.map((p) => ({ ...p, y: p.y + lift(p.x, ctx.fontSize) })),
    // ...and so must the letter shape it is clipped to.
    outline: withOutline ? (contour, ctx) => contour.map((p) => ({ x: p.x, y: p.y + lift(p.x, ctx.fontSize) })) : undefined,
  };
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { direction: 'column', hint: 'Without outline() the waved ink still meets the unmoved letters, so it is clipped away wherever they no longer overlap.' });
  const time = { mode: 'uncontrolled', loop: true, loopGap: 0.8 } as const;

  for (const withOutline of [false, true]) {
    const box = stage.pane({ label: withOutline ? 'geometry + outline' : 'geometry only' });
    box.style.fontSize = stage.preview ? '36px' : '78px';
    stage.own(new TegakiEngine(box, { text: 'wavy letters', font: caveat, time, quality: { clipText: true }, plugins: [wave(withOutline)] }));
  }

  if (!stage.preview) stage.say('outline: (contour, ctx) => contour.map((p) => ({ x: p.x, y: p.y + lift(p.x) }))');
  return stage.dispose;
};

export default mount;
