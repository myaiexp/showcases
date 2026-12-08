// stroke.nibs: the nib stamps of each stroke, outlined as ellipses over the ink
import { type TegakiPlugin, TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const showNibs: TegakiPlugin = {
  name: 'nib-outlines',
  overlay({ ctx, frame }) {
    ctx.strokeStyle = '#27d3ff';
    ctx.lineWidth = 1.5;
    for (const s of frame.strokes) {
      for (const nib of s.nibs) {
        if (s.progress < nib.t) continue; // the pen has not got there yet
        const at = s.path.pointAt(nib.t);
        ctx.beginPath();
        // dx, dy are px from the path point; rx, ry are multiples of the ink width there.
        ctx.ellipse(at.x + nib.dx, at.y + nib.dy, nib.rx * at.width, nib.ry * at.width, nib.angle, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  },
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Caveat has nibs on many strokes: the thick starts and ends of letters are nib stamps, not wider path points.' });
  const box = stage.pane();
  box.style.fontSize = stage.preview ? '60px' : '150px';

  const engine = stage.own(new TegakiEngine(box, { text: 'Nibs', font: caveat, time: { mode: 'uncontrolled', loop: true, loopGap: 1.2 }, plugins: [showNibs] }));
  stage.every(400, () => {
    const all = engine.frameAt(engine.duration).strokes;
    stage.info(`${all.reduce((n, s) => n + s.nibs.length, 0)} nibs on ${all.filter((s) => s.nibs.length).length} of ${all.length} strokes`);
  });

  stage.say('stroke.nibs → { t, dx, dy, rx, ry, angle }');
  return stage.dispose;
};

export default mount;
