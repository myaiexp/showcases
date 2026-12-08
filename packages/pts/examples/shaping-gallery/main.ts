// Every Shaping function plotted over t = 0..1, with a dot riding each curve
import { CanvasSpace, Num, Shaping } from 'pts';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

type Fn = (t: number, c?: number) => number;

const NAMES = [
  'linear', 'quadraticIn', 'quadraticOut', 'quadraticInOut', 'cubicIn', 'cubicOut', 'cubicInOut',
  'exponentialIn', 'exponentialOut', 'sineIn', 'sineOut', 'sineInOut', 'cosineApprox',
  'circularIn', 'circularOut', 'circularInOut', 'elasticIn', 'elasticOut', 'elasticInOut',
  'bounceIn', 'bounceOut', 'bounceInOut', 'sigmoid', 'logSigmoid', 'seat',
  'quadraticBezier', 'cubicBezier', 'quadraticTarget', 'cliff',
] as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 480, hint: 'Each cell plots one Shaping function; the dot rides it with t = Num.cycle-style time.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();

  const cols = stage.preview ? 8 : 6;
  const rows = Math.ceil(NAMES.length / cols);

  space.add((time) => {
    const t = (time % 2600) / 2600; // 0..1 and around again
    const cw = space.width / cols;
    const ch = space.height / rows;
    NAMES.forEach((name, i) => {
      const fn = Shaping[name] as Fn;
      const x0 = (i % cols) * cw + 5;
      const y0 = Math.floor(i / cols) * ch + 4;
      const w = cw - 10;
      const h = ch - (stage.preview ? 10 : 22);
      // y runs from -0.3 to 1.3 so the overshoot of elastic and bounce stays inside the cell
      const at = (u: number): [number, number] => [x0 + u * w, y0 + h * (1 - Num.mapToRange(fn(u), -0.3, 1.3, 0, 1))];
      form.fillOnly('rgba(255,255,255,0.04)').rect([[x0, y0], [x0 + w, y0 + h]]);
      form.strokeOnly('rgba(255,255,255,0.12)', 1).line([[x0, y0 + h * (1 - 0.3 / 1.6)], [x0 + w, y0 + h * (1 - 0.3 / 1.6)]]);
      const curve = Array.from({ length: 36 }, (_, k) => at(k / 35));
      form.strokeOnly('#7fd3ff', 1.5).line(curve);
      form.fillOnly('#ffd166').point(at(t), 2.5, 'circle');
      if (!stage.preview) form.font(10).fillOnly('#9fb0d8').text([x0, y0 + h + 12], name);
    });
  });

  space.bindMouse().bindTouch().play();
  stage.say(stage.preview ? 'Shaping.*(t)' : 'Shaping.quadraticIn(t), Shaping.elasticOut(t), Shaping.bounceInOut(t) ...');
  return stage.dispose;
};

export default mount;
