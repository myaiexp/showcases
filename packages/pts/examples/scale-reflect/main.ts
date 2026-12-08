// Group.scale and Group.reflect2D: the blue line sets the size and the mirror
import { CanvasSpace, Group } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the pointer: its distance from the centre is the scale, its angle is the mirror line.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();
  let flag = new Group();

  space.add({
    start: () => {
      // an uneven flag, so the mirror image is easy to tell from the original
      flag = Group.fromArray([[0, 0], [60, 8], [34, 30], [52, 64], [0, 48]]).add(space.center.x + 10, space.center.y - 70);
    },
    animate: () => {
      if (!flag.length) return;
      const c = space.center;
      const v = space.pointer.$subtract(c);
      const k = v.magnitude() / 120;
      const mirror = new Group(c, space.pointer);

      const scaled = flag.clone().scale(k, c); // every Pt moves toward or away from the anchor c
      const mirrored = scaled.clone().reflect2D(mirror); // then flipped over the line c to pointer

      const far = v.$unit().multiply(1000);
      form.strokeOnly('rgba(255,255,255,0.18)', 1).line([c.$subtract(far), c.$add(far)]);
      form.strokeOnly('rgba(255,255,255,0.3)', 1.5).polygon(flag);
      form.fill('rgba(255,143,90,0.7)').stroke('#ffd1b0', 1.5).polygon(scaled);
      form.fill('rgba(77,171,255,0.7)').stroke('#bfe0ff', 1.5).polygon(mirrored);
      form.strokeOnly('#4dabff', 3).line(mirror);
      form.fillOnly('#fff').point(c, 4, 'circle');
      stage.info(`scale = ${k.toFixed(2)}   mirror angle = ${v.angle().toFixed(2)} rad\nflag.clone().scale( ${k.toFixed(2)}, centre ).reflect2D( [ centre, pointer ] )`);
    },
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander({ speed: 0.9 });
  stage.say('group.scale( k, anchor ), group.reflect2D( line )');
  return stage.dispose;
};

export default mount;
