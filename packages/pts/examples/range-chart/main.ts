// A Range over a sliding data window: mapTo(0, 1) fits the points to the chart, ticks(4) draws the axis
import { CanvasSpace, Group, Num, Pt, Range } from 'pts';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'New values arrive on the right. The Range is rebuilt each frame, so the axis rescales to whatever is in the window.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();

  const size = stage.preview ? 40 : 90;
  let data = new Group();
  let n = 0;
  let value = 1200;
  let volatility = 60;

  const push = (): void => {
    value += (Num.random() - 0.48) * volatility;
    data.push(new Pt(n++, value)); // [index, value]: two dimensions, in very different units
    if (data.length > size) data = data.slice(-size) as Group;
  };
  for (let i = 0; i < size; i++) push();

  space.add(() => {
    const r = new Range(data); // per-dimension min, max and magnitude
    const m = { l: stage.preview ? 38 : 56, r: 12, t: 12, b: 14 };
    const w = space.width - m.l - m.r;
    const h = space.height - m.t - m.b;

    // mapTo(0, 1) maps every dimension of every Pt into 0..1; then scale to pixels (y flipped).
    const line = r.mapTo(0, 1).map((p) => new Pt(m.l + p[0]! * w, m.t + (1 - p[1]!) * h));

    r.ticks(4).forEach((tk) => {
      const y = m.t + (1 - Num.normalizeValue(tk[1]!, r.min[1]!, r.max[1]!)) * h;
      form.strokeOnly('rgba(255,255,255,0.12)', 1).line([[m.l, y], [m.l + w, y]]);
      form.font(stage.preview ? 9 : 11).fillOnly('#9fb0d8').text([4, y + 4], tk[1]!.toFixed(0));
    });
    form.fillOnly('rgba(80,180,255,0.15)').polygon([...line, new Pt(m.l + w, m.t + h), new Pt(m.l, m.t + h)]);
    form.strokeOnly('#7fd3ff', 2, 'round').line(line);
    form.fillOnly('#ffd166').point(line[line.length - 1]!, 4, 'circle');
    stage.info(`min ${r.min[1]!.toFixed(1)}  max ${r.max[1]!.toFixed(1)}  magnitude ${r.magnitude[1]!.toFixed(1)}  (x: ${r.min[0]}..${r.max[0]})`);
  });

  space.bindMouse().bindTouch().play();
  stage.every(stage.preview ? 90 : 110, push);
  stage.slider('Volatility', { min: 10, max: 300, step: 10, value: volatility, onInput: (v) => (volatility = v) });
  stage.say(stage.preview ? 'Range.mapTo, Range.ticks' : 'new Range(points).mapTo(0, 1) · range.ticks(4) · range.min / max / magnitude');
  return stage.dispose;
};

export default mount;
