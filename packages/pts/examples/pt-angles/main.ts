// Pt.angle and Pt.angleBetween: the arc is the signed angle from b to a
import { CanvasSpace, Geom, Pt } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the pointer: a follows it. Vector b turns slowly. Angles are in radians.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();

  space.add((time) => {
    const o = space.center;
    const R = Math.min(space.width, space.height) * 0.38;
    const a = space.pointer.$subtract(o);
    const b = new Pt(R, 0).toAngle(time / 2500); // toAngle keeps the length, sets the direction

    const angA = a.angle(); // from the x axis, -PI to PI
    const between = b.angleBetween(a); // signed angle from b to a

    form.strokeOnly('rgba(255,255,255,0.15)', 1).line([o.$subtract(R, 0), o.$add(R, 0)]);
    // the arc from b to a, drawn counter-clockwise when the angle is negative
    form.fill('rgba(255,209,102,0.25)').stroke('#ffd166', 2).arc(o, R * 0.45, b.angle(), b.angle() + between, between < 0);
    form.strokeOnly('#4dabff', 3).line([o, o.$add(a)]);
    form.strokeOnly('#ff8f5a', 3).line([o, o.$add(b)]);
    form.fillOnly('#fff').point(o, 3, 'circle');

    const deg = (r: number): string => `${r.toFixed(2)} rad = ${Geom.toDegree(r).toFixed(0)} deg`;
    stage.info(`a.angle()      = ${deg(angA)}\nb.angle()      = ${deg(b.angle())}\nb.angleBetween( a ) = ${deg(between)}`);
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander();
  stage.say('a.angle(), b.angleBetween( a ), Geom.toDegree()');
  return stage.dispose;
};

export default mount;
