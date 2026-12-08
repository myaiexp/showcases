// Create.radialPts: rings of points around a centre, each ring offset by its own angle
import { CanvasSpace, Color, Const, Create } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Rings of radialPts spin at different speeds around the pointer.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0c0f1a', retina: true }));
  const form = space.getForm();

  let rings = stage.preview ? 6 : 9;
  let perRing = 6;

  space.add((time) => {
    const t = time / 1000;
    const max = Math.min(space.width, space.height) * 0.48;
    for (let r = 1; r <= rings; r++) {
      const radius = (max * r) / rings;
      // angleOffset turns the whole ring; neighbouring rings turn opposite ways.
      const pts = Create.radialPts(space.pointer, radius, perRing * r, t * 0.4 * (r % 2 ? 1 : -1) / r * 2);
      const hue = (r / rings) * 280 + t * 20;
      const fill = Color.oklch(0.75, 0.15, hue).toMode('rgb', true).hex;
      form.strokeOnly(Color.oklch(0.4, 0.06, hue).toMode('rgb', true).hex, 1).polygon(pts);
      form.fillOnly(fill).points(pts, 1.5 + (r / rings) * 2.5, 'circle');
    }
    form.fillOnly('#fff').point(space.pointer, 3, 'circle');
    stage.info(`Create.radialPts(pointer, r, ${perRing} * ring, angleOffset)   full turn = ${Const.two_pi.toFixed(3)} rad`);
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander({ speed: 0.8 });
  stage.slider('Rings', { min: 2, max: 14, step: 1, value: rings, onInput: (v) => (rings = v) });
  stage.slider('Points per ring', { min: 3, max: 14, step: 1, value: perRing, onInput: (v) => (perRing = v) });
  stage.say(stage.preview ? 'Create.radialPts' : 'Create.radialPts(center, radius, count, angleOffset)');
  return stage.dispose;
};

export default mount;
