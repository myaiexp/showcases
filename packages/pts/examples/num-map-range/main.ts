// The pointer's x run through Num.mapToRange, Num.clamp and Num.boundValue, drawn as moving markers
import { CanvasSpace, Color, Num } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move across the canvas: the same x lands in four different places.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();

  space.add(() => {
    const w = space.width;
    const x = space.pointer.x;
    const rowH = space.height / 4;
    const pad = 12;
    const track = (row: number, label: string): number => {
      const y = rowH * (row + 0.5);
      form.strokeOnly('rgba(255,255,255,0.18)', 1).line([[pad, y], [w - pad, y]]);
      if (!stage.preview) form.font(12).fillOnly('#9fb0d8').text([pad, y - 16], label);
      return y;
    };
    const mark = (px: number, y: number, hex: string): void => void form.fillOnly(hex).point([px, y], 7, 'circle');

    // 1. mapToRange: the canvas width becomes 0..360, which colours a swatch
    const deg = Num.mapToRange(x, 0, w, 0, 360);
    const y0 = track(0, 'Num.mapToRange(x, 0, width, 0, 360)');
    const hex = Color.oklch(0.75, 0.16, deg).toMode('rgb', true).hex;
    mark(Num.clamp(x, pad, w - pad), y0, hex);
    form.fillOnly(hex).rect([[w - pad - 40, y0 - 12], [w - pad, y0 + 12]]);

    // 2. clamp: stuck between 30% and 70% of the width
    const lo = w * 0.3;
    const hi = w * 0.7;
    const y1 = track(1, 'Num.clamp(x, 30%, 70%)');
    form.fillOnly('rgba(120,200,255,0.18)').rect([[lo, y1 - 10], [hi, y1 + 10]]);
    mark(Num.clamp(x, lo, hi), y1, '#7fd3ff');

    // 3. boundValue: x * 3 loops back into 0..width, like an angle wrapping at 360
    const y2 = track(2, 'Num.boundValue(x * 3, 0, width)');
    mark(Num.boundValue(x * 3, 0, w), y2, '#ffd166');

    // 4. normalizeValue then lerp: x as 0..1, then mapped onto a short range in the middle
    const n = Num.normalizeValue(x, 0, w);
    const y3 = track(3, 'Num.lerp(40%, 60%, Num.normalizeValue(x, 0, width))');
    mark(Num.lerp(w * 0.4, w * 0.6, n), y3, '#ff8fa3');
    stage.info(`x ${x.toFixed(1)}  → deg ${deg.toFixed(1)}  clamp ${Num.clamp(x, lo, hi).toFixed(1)}  bound ${Num.boundValue(x * 3, 0, w).toFixed(1)}  normalized ${n.toFixed(3)}`);
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander({ speed: 1.4, margin: 0.03 });
  stage.say(stage.preview ? 'Num.mapToRange, clamp, boundValue' : 'Num.mapToRange · Num.clamp · Num.boundValue · Num.normalizeValue · Num.lerp');
  return stage.dispose;
};

export default mount;
