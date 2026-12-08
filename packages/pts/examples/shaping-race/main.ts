// Dots racing along lanes: Num.cycle(t, method) runs 0 to 1 and back with a different Shaping easing per lane
import { CanvasSpace, Color, Num, Shaping } from 'pts';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'One shared clock, eight easings. Num.cycle turns t into 0 → 1 → 0 using the method you give it.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0d1120', retina: true }));
  const form = space.getForm();

  const lanes: [string, (t: number) => number][] = [
    ['sineInOut', Shaping.sineInOut],
    ['quadraticIn', Shaping.quadraticIn],
    ['cubicOut', Shaping.cubicOut],
    ['circularInOut', Shaping.circularInOut],
    ['elasticOut', Shaping.elasticOut],
    ['bounceOut', Shaping.bounceOut],
    ['sigmoid', (t) => Shaping.sigmoid(t)],
    ['cliff', (t) => Shaping.cliff(t)],
  ];
  let period = 3200;

  space.add((time) => {
    const t = (time % period) / period;
    const laneH = space.height / lanes.length;
    const left = stage.preview ? 10 : 96;
    const right = space.width - 16;
    lanes.forEach(([name, method], i) => {
      const y = laneH * (i + 0.5);
      const v = Num.cycle(t, method);
      const x = Num.lerp(left, right, v);
      const hex = Color.oklch(0.75, 0.15, (i / lanes.length) * 300).toMode('rgb', true).hex;
      form.strokeOnly('rgba(255,255,255,0.12)', 1).line([[left, y], [right, y]]);
      form.fillOnly(hex + '55').rect([[left, y - 3], [x, y + 3]]);
      form.fillOnly(hex).point([x, y], laneH * 0.28, 'circle');
      if (!stage.preview) form.font(12).fillOnly('#9fb0d8').text([8, y + 4], name);
    });
  });

  space.bindMouse().bindTouch().play();
  stage.slider('Period (ms)', { min: 1000, max: 8000, step: 100, value: period, onInput: (v) => (period = v) });
  stage.say(stage.preview ? 'Num.cycle(t, Shaping.x)' : 'Num.cycle(t, Shaping.bounceOut) → Num.lerp(left, right, v)');
  return stage.dispose;
};

export default mount;
