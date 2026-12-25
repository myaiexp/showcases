// Closed shape: LINE_STRIP vertices closed with endShape('close'), a breathing star
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Without 'close' the outline stays open between the first and last vertex." });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14) }));
  let closed = true;
  let points = 5;
  stage.toggle('Close', { checked: true, onChange: (v) => (closed = v) });
  stage.slider('Points', { min: 3, max: 12, step: 1, value: 5, onInput: (v) => (points = v) });

  t.draw(() => {
    t.background(10, 6, 16);
    const { cols, rows } = t.grid!;
    // Cards toggle the closing edge so both outlines show.
    const close = stage.preview ? Math.floor(t.secs / 1.5) % 2 === 0 : closed;
    const r = Math.min(cols * 0.2, rows * 0.42);
    t.rotateZ(t.secs * 20);

    t.char('■');
    t.charColor(255, 200, 50);
    t.beginShape(t.LINE_STRIP);
    for (let k = 0; k < points * 2; k++) {
      const a = (k / (points * 2)) * Math.PI * 2;
      const rr = (k % 2 ? 0.45 : 1) * r * (1 + 0.15 * Math.sin(t.secs * 2));
      t.vertex(Math.cos(a) * rr * 1.7, Math.sin(a) * rr);
    }
    if (close) t.endShape('close');
    else t.endShape();
    stage.say(close ? "endShape('close')" : 'endShape()');
  });

  return stage.dispose;
};

export default mount;
