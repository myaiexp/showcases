// A Mat built from chained scale2D, shear2D, rotate2D and translate2D, applied to a shape with Mat.transform2D
import { CanvasSpace, Group, Mat, Pt } from 'pts';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The faint shape is the original. The bright one is every point sent through one matrix built by chaining the four transforms.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0d1120', retina: true }));
  const form = space.getForm();

  let spin = 0;
  let scale = 1;
  let shear = 0;
  let auto = true;

  space.add((time) => {
    const t = time / 1000;
    if (auto) {
      spin = Math.sin(t * 0.7) * 1.2;
      scale = 1 + Math.sin(t * 0.9) * 0.35;
      shear = Math.sin(t * 0.5) * 0.6;
    }
    const s = Math.min(space.width, space.height) * 0.22;
    const c = space.center;
    // a little house, centred on the origin
    const house = new Group(new Pt(-s, s), new Pt(-s, -s * 0.2), new Pt(0, -s), new Pt(s, -s * 0.2), new Pt(s, s)).map((p) => p.$add(c)) as Group;

    // the matrix is built once; each call changes the same 3x3 and returns it, so they chain
    const m = new Mat().scale2D([scale, scale], c).shear2D([shear, 0], c).rotate2D(spin, c).translate2D([Math.sin(t) * s * 0.3, 0]);
    const moved = house.map((p) => Mat.transform2D(p, m.value));

    form.strokeOnly('rgba(255,255,255,0.2)', 1.5).polygon(house);
    form.fill('rgba(255,160,90,0.3)').stroke('#ffb347', 3, 'round').polygon(moved);
    form.fillOnly('#fff').points(moved, 3, 'circle');
    form.fillOnly('#fff').point(c, 3, 'circle');
    stage.info(`scale ${scale.toFixed(2)}  shear ${shear.toFixed(2)}  rotate ${spin.toFixed(2)} rad\n` + m.value.map((r) => '[' + [r[0], r[1], r[2]].map((v) => v!.toFixed(2).padStart(7)).join(' ') + ' ]').join('\n'));
  });

  space.bindMouse().bindTouch().play();
  stage.slider('Scale', { min: 0.4, max: 1.8, step: 0.05, value: scale, onInput: (v) => {
    scale = v;
    auto = false;
  } });
  stage.slider('Shear', { min: -1, max: 1, step: 0.05, value: shear, onInput: (v) => {
    shear = v;
    auto = false;
  } });
  stage.slider('Rotate', { min: -3.14, max: 3.14, step: 0.05, value: spin, onInput: (v) => {
    spin = v;
    auto = false;
  } });
  stage.toggle('Animate', { checked: auto, onChange: (v) => (auto = v) });
  stage.say(stage.preview ? 'new Mat().scale2D().shear2D().rotate2D()' : 'new Mat().scale2D(…).shear2D(…).rotate2D(…) → Mat.transform2D(pt, mat.value)');
  return stage.dispose;
};

export default mount;
