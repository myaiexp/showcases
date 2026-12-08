// A Pt stores Float32 values, so compare with equals( pt, threshold )
import { CanvasSpace, Pt } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the pointer into the square: equals() is true when every value is within the threshold.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();
  let threshold = 40;

  space.add(() => {
    const target = space.center.clone();
    const same = space.pointer.equals(target, threshold);
    const th = Math.max(threshold, 0.5);

    // equals() tests each value on its own, so the "equal" zone is a square
    form.fill(same ? 'rgba(123,216,143,0.25)' : 'rgba(255,255,255,0.05)').stroke(same ? '#7bd88f' : '#556', 2)
      .rect([target.$subtract(th), target.$add(th)]);
    form.fillOnly('#ffd166').point(target, 4, 'circle');
    form.fillOnly(same ? '#7bd88f' : '#4dabff').point(space.pointer, 7, 'circle');

    // a Pt is a Float32Array: 0.1 is rounded to the nearest 32-bit float
    const p = new Pt(0.1, 0.2);
    stage.info(
      [
        `pointer.equals( centre, ${threshold} ) = ${same}`,
        `new Pt( 0.1, 0.2 )[0] = ${p[0]}   === 0.1 ? ${p[0] === 0.1}`,
        `p.equals( [0.1, 0.2] ) = ${p.equals([0.1, 0.2])}   (default threshold 0.000001)`,
      ].join('\n'),
    );
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander({ speed: 0.9 });
  stage.slider('threshold', { min: 0, max: 100, step: 1, value: threshold, onInput: (v) => (threshold = v) });
  stage.say('pointer.equals( centre, threshold )');
  return stage.dispose;
};

export default mount;
