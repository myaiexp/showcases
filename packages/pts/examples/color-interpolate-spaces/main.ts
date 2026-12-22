// Interpolating two colours in rgb, hsl, lab and oklch with Geom.interpolate, then converting to rgb
import { CanvasSpace, Color, Geom } from 'pts';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The same two end colours, blended four ways. Notice the muddy middle of rgb, and the hue path of hsl and oklch.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();

  let hueA = 20;
  let hueB = 230;
  let auto = true;
  const modes = ['rgb', 'hsl', 'lab', 'oklch'] as const;
  const make = { rgb: Color.rgb, hsl: Color.hsl, lab: Color.lab, oklch: Color.oklch };

  space.add((time) => {
    if (auto) {
      hueA = (time / 70) % 360;
      hueB = (hueA + 160) % 360;
    }
    // Both ends are made in oklch, converted to rgb, then re-expressed in each mode and interpolated there.
    const a = Color.oklch(0.7, 0.17, hueA).toMode('rgb', true);
    const b = Color.oklch(0.7, 0.17, hueB).toMode('rgb', true);
    const rowH = space.height / modes.length;
    const left = stage.preview ? 44 : 60;
    const steps = stage.preview ? 24 : 64;
    const w = (space.width - left - 6) / steps;

    modes.forEach((mode, r) => {
      const from = a.clone().toMode(mode, true);
      const to = b.clone().toMode(mode, true);
      for (let i = 0; i < steps; i++) {
        const mid = Geom.interpolate(from, to, i / (steps - 1));
        const hex = make[mode](mid[0], mid[1], mid[2]).toMode('rgb', mode !== 'rgb').hex;
        form.fillOnly(hex).rect([[left + i * w, r * rowH + 3], [left + (i + 1) * w + 0.6, (r + 1) * rowH - 3]]);
      }
      form.font(stage.preview ? 10 : 13).fillOnly('#cfd6ee').text([6, r * rowH + rowH / 2 + 4], mode);
    });
  });

  space.bindMouse().bindTouch().play();
  stage.slider('Hue A', { min: 0, max: 360, step: 1, value: hueA, onInput: (v) => {
    hueA = v;
    auto = false;
  } });
  stage.slider('Hue B', { min: 0, max: 360, step: 1, value: hueB, onInput: (v) => {
    hueB = v;
    auto = false;
  } });
  stage.toggle('Auto', { checked: auto, onChange: (v) => (auto = v) });
  stage.say(stage.preview ? 'Geom.interpolate in each mode' : 'Geom.interpolate(a, b, t) in each mode, then toMode("rgb", true)');
  return stage.dispose;
};

export default mount;
