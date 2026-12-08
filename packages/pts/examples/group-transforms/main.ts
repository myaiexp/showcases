// A whole Group scaled, rotated and moved at once to build a spiral of stars
import { CanvasSpace, Create, Group } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the pointer: each copy is shifted a little more toward it.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();
  let shear = 0;
  const COPIES = stage.preview ? 12 : 18;

  space.add((time) => {
    const c = space.center;
    const R = Math.min(space.width, space.height) * 0.34;
    const t = time / 1000;
    const pull = space.pointer.$subtract(c).divide(COPIES * 1.4);

    for (let i = 0; i < COPIES; i++) {
      // a ten-point star: radial Pts, every other one pulled in toward the centre
      const g = Group.fromPtArray(Create.radialPts(c, R, 10).map((p, k) => (k % 2 ? c.$add(p.$subtract(c).multiply(0.45)) : p)));
      // each call changes every Pt in the Group
      g.scale(1 - i * 0.045, c).rotate2D(i * 0.14 + t * 0.4, c).shear2D(shear * i * 0.02, c).moveBy(pull.x * i, pull.y * i);
      const hue = (200 + i * 12 + t * 20) % 360;
      form.fill(`hsla(${hue},75%,60%,0.1)`).stroke(`hsl(${hue},80%,65%)`, 1.2).polygon(g);
    }
    stage.info(`${COPIES} copies: scale( ${(1 - 0.045).toFixed(3)}^i ), rotate2D( i * 0.14 + t ), shear2D( ${shear.toFixed(1)} ), moveBy( pull * i )`);
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander({ speed: 0.8 });
  stage.slider('shear', { min: -5, max: 5, step: 0.1, value: shear, onInput: (v) => (shear = v) });
  stage.say('group.scale().rotate2D().shear2D().moveBy()');
  return stage.dispose;
};

export default mount;
