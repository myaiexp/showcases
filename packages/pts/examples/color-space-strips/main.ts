// The same dark-to-light sweep drawn in six colour spaces, each converted to RGB with toMode
import { CanvasSpace, Color } from 'pts';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each strip sweeps lightness from 0 to 1 while the hue turns slowly. Compare how evenly each space steps.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();

  // u runs 0..1 along the strip, hue in degrees. Every colour is converted to rgb before .hex.
  // Each constructor makes a colour in its own space; toMode('rgb', true) converts it to rgb.
  const rows: [string, (u: number, hue: number) => Color][] = [
    ['hsl', (u, h) => Color.hsl(h, 0.8, u)],
    ['hsb', (u, h) => Color.hsb(h, 0.8, u)],
    ['lab', (u, h) => Color.lab(u * 100, Math.cos((h * Math.PI) / 180) * 60, Math.sin((h * Math.PI) / 180) * 60)],
    ['lch', (u, h) => Color.lch(u * 100, 60, h)],
    ['oklab', (u, h) => Color.oklab(u, Math.cos((h * Math.PI) / 180) * 0.15, Math.sin((h * Math.PI) / 180) * 0.15)],
    ['oklch', (u, h) => Color.oklch(u, 0.15, h)],
  ];
  let speed = 1;

  space.add((time) => {
    const hue = ((time / 60) * speed) % 360;
    const left = stage.preview ? 44 : 64;
    const rowH = space.height / rows.length;
    const steps = stage.preview ? 24 : 56;
    const w = (space.width - left - 8) / steps;
    rows.forEach(([name, make], r) => {
      for (let i = 0; i < steps; i++) {
        const hex = make(i / (steps - 1), hue).toMode('rgb', true).hex;
        form.fillOnly(hex).rect([[left + i * w, r * rowH + 3], [left + (i + 1) * w + 0.6, (r + 1) * rowH - 3]]);
      }
      form.font(stage.preview ? 10 : 13).fillOnly('#cfd6ee').text([6, r * rowH + rowH / 2 + 4], name);
    });
  });

  space.bindMouse().bindTouch().play();
  stage.slider('Hue speed', { min: 0, max: 4, step: 0.1, value: speed, onInput: (v) => (speed = v) });
  stage.say(stage.preview ? 'toMode("rgb", true).hex' : 'Color.hsl / hsb / lab / lch / oklab / oklch(...).toMode("rgb", true).hex');
  return stage.dispose;
};

export default mount;
