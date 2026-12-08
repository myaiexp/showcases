// An overlay plugin: a pencil drawn with canvas paths at the head of each active stroke
import { expandBox, type TegakiPlugin, TegakiEngine, unionBoxes } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const pencil: TegakiPlugin = {
  name: 'pencil-tip',
  bounds: ({ strokes, fontSize }) => expandBox(unionBoxes(strokes.map((s) => s.path.bounds())), fontSize * 0.9),
  overlay({ ctx, frame, fontSize }) {
    const length = fontSize * 0.85;
    const half = fontSize * 0.07;
    for (const { head } of frame.active) {
      ctx.save();
      ctx.translate(head.x, head.y);
      ctx.rotate(0.55); // leans up and to the right
      ctx.fillStyle = '#f0cf9a'; // the sharpened wood
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-half, -length * 0.2);
      ctx.lineTo(half, -length * 0.2);
      ctx.fill();
      ctx.fillStyle = '#2b2b2b'; // the lead
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-half * 0.35, -length * 0.07);
      ctx.lineTo(half * 0.35, -length * 0.07);
      ctx.fill();
      ctx.fillStyle = '#f5b82e'; // the body
      ctx.fillRect(-half, -length * 0.9, half * 2, length * 0.7);
      ctx.fillStyle = '#e07a7a'; // the eraser
      ctx.fillRect(-half, -length, half * 2, length * 0.1);
      ctx.restore();
    }
  },
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'frame.active lists the strokes being drawn right now; each has a head with x, y, angle and width.' });
  const box = stage.pane();
  box.style.fontSize = stage.preview ? '50px' : '110px';

  stage.own(new TegakiEngine(box, { text: 'pencil', font: caveat, time: { mode: 'uncontrolled', loop: true, loopGap: 0.8 }, plugins: [pencil] }));

  stage.say('overlay({ ctx, frame }) { for (const { head } of frame.active) … }');
  return stage.dispose;
};

export default mount;
