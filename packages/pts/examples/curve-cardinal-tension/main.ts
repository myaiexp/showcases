// Curve.cardinal with a tension that sweeps from 0 to 1, against the Catmull-Rom curve (tension 0.5)
import { CanvasSpace, Curve, Group, Num, Pt } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Tension 0.5 is Catmull-Rom (white). Move the pointer: it is the middle anchor of the curve.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();

  let tension = 0.5;
  let auto = true;

  space.add((time) => {
    if (auto) tension = Num.cycle((time % 6000) / 6000);
    const w = space.width;
    const h = space.height;
    const pts = new Group(
      new Pt(w * 0.08, h * 0.7),
      new Pt(w * 0.28, h * 0.25),
      new Pt(w * 0.48, h * 0.75),
      space.pointer.clone(),
      new Pt(w * 0.72, h * 0.8),
      new Pt(w * 0.92, h * 0.3),
    );
    form.strokeOnly('rgba(255,255,255,0.15)', 1).line(pts);
    form.strokeOnly('rgba(255,255,255,0.55)', 1.5).line(Curve.catmullRom(pts, 24));
    // the same anchors, with the tension chosen above
    form.strokeOnly('#ffd166', 3).line(Curve.cardinal(pts, 24, tension));
    form.fillOnly('#ffd166').points(pts, 4, 'circle');
    stage.info(`Curve.cardinal(pts, 24, ${tension.toFixed(2)})   white: Curve.catmullRom(pts, 24)`);
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander({ speed: 0.8 });
  stage.slider('Tension', { min: 0, max: 1, step: 0.01, value: tension, onInput: (v) => {
    tension = v;
    auto = false;
  } });
  stage.toggle('Sweep', { checked: auto, onChange: (v) => (auto = v) });
  stage.say(stage.preview ? 'Curve.cardinal(pts, steps, tension)' : 'Curve.cardinal(pts, 24, tension) against Curve.catmullRom(pts, 24)');
  return stage.dispose;
};

export default mount;
