// Pt.toAngle points an arrow at an angle; rotate2D swings a Pt round an anchor
import { CanvasSpace, Const, Pt } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the pointer: the planet follows it, and its moons swing around it.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();

  space.add((time) => {
    const t = time / 1000;

    // toAngle: keep the length (90), change the direction. It is measured from (0,0), so move it to the centre.
    const arm = new Pt(90, 0).toAngle(t * 0.8).add(space.center);
    form.strokeOnly('rgba(255,255,255,0.25)', 1).line([space.center, arm]);
    form.fillOnly('#7bd88f').point(arm, 6, 'circle');

    // toAngle( angle, length, true ) starts from the Pt's own position instead of (0,0)
    const ray = space.pointer.clone().toAngle(-t * 0.8, 40, true);
    form.strokeOnly('#7bd88f', 2).line([space.pointer, ray]);

    // rotate2D( angle, anchor ): a moon orbits the pointer, a smaller moon orbits that moon
    const moon = space.pointer.$add(55, 0).rotate2D(t * 1.5, space.pointer);
    const moonlet = moon.$add(22, 0).rotate2D(t * 4, moon);
    form.strokeOnly('rgba(255,255,255,0.15)', 1).line([space.pointer, moon]).line([moon, moonlet]);
    form.fillOnly('#4dabff').point(space.pointer, 9, 'circle');
    form.fillOnly('#ffd166').point(moon, 5, 'circle');
    form.fillOnly('#ff8f5a').point(moonlet, 3, 'circle');

    const deg = Math.round(((t * 0.8) % Const.two_pi) * (180 / Math.PI));
    stage.info(`green arm: new Pt( 90, 0 ).toAngle( ${(t * 0.8 % Const.two_pi).toFixed(2)} )  (${deg} deg)`);
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander();
  stage.say('pt.toAngle( angle, length, true ), pt.rotate2D( angle, anchor )');
  return stage.dispose;
};

export default mount;
