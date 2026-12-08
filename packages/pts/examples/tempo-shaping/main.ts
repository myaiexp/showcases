// A Shaping function turns the progress value t into different tweening styles
import { CanvasSpace, Num, Pt, Shaping, Tempo } from 'pts';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const LANES: { name: string; fn: (t: number) => number }[] = [
  { name: 'linear', fn: (t) => Shaping.linear(t) },
  { name: 'quadraticInOut', fn: (t) => Shaping.quadraticInOut(t) },
  { name: 'cubicOut', fn: (t) => Shaping.cubicOut(t) },
  { name: 'elasticOut', fn: (t) => Shaping.elasticOut(t) },
  { name: 'bounceOut', fn: (t) => Shaping.bounceOut(t) },
  { name: 'sineInOut', fn: (t) => Shaping.sineInOut(t) },
  { name: 'Num.cycle', fn: (t) => Num.cycle(t) },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Every 2 beats each ball travels across, back and forth, with the lane\'s easing.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();
  const tempo = new Tempo(70);
  space.add(tempo);
  const pos = LANES.map(() => 0);

  LANES.forEach((lane, i) => {
    tempo.every(2).progress((count, t) => {
      // every other period runs backwards, so the ball returns
      pos[i] = lane.fn(count % 2 ? 1 - t : t);
    });
  });

  space.add(() => {
    const rowH = space.height / LANES.length;
    const x0 = 14;
    const x1 = space.width - 14;
    LANES.forEach((lane, i) => {
      const y = rowH * (i + 0.5);
      const x = Num.lerp(x0, x1, pos[i]!);
      form.strokeOnly('rgba(255,255,255,0.12)', 1).line([new Pt(x0, y), new Pt(x1, y)]);
      form.fillOnly(`hsl(${190 + i * 25},80%,62%)`).point(new Pt(x, y), Math.min(7, rowH * 0.3), 'circle');
      if (!stage.preview) form.fillOnly('rgba(255,255,255,0.5)').font(10).text(new Pt(x0, y - 7), lane.name);
    });
    stage.info(LANES.map((l, i) => `${l.name.padEnd(15)} ${pos[i]!.toFixed(2)}`).join('\n'));
  });

  space.play();
  stage.say('Shaping.elasticOut( t ), bounceOut( t ), Num.cycle( t )');
  return stage.dispose;
};

export default mount;
