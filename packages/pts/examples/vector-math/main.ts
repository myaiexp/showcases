// Vectors from the centre: $add, $subtract, $multiply, $unit and magnitude
import { CanvasSpace, Group, Pt } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the pointer to set vector a; vector b turns on its own.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();

  space.add((time) => {
    const o = space.center;
    const a = space.pointer.$subtract(o); // an arrow from the centre to the pointer
    const b = new Pt(80, 0).rotate2D(time / 1400); // a second arrow that turns
    const sum = a.$add(b);
    const diff = a.$subtract(b);
    const half = a.$multiply(0.5);
    const unit = a.$unit().multiply(50); // $unit: same direction, length 1; here scaled to 50

    // $-prefixed functions give new Pts, so a and b are untouched. Arrows are drawn from o.
    const arrow = (v: Pt, color: string, label: string, w = 2): void => {
      const tip = o.$add(v);
      form.strokeOnly(color, w).line([o, tip]);
      form.fillOnly(color).point(tip, 4, 'circle').font(12).text(tip.$add(8, -6), label);
    };
    form.strokeOnly('rgba(255,255,255,0.15)', 1).polygon(Group.fromPtArray([o, o.$add(a), o.$add(sum), o.$add(b)]));
    arrow(sum, '#ffffff', 'a + b', 3);
    arrow(diff, '#b28dff', 'a - b');
    arrow(half, '#7bd88f', 'a * 0.5');
    arrow(unit, '#ffd166', 'unit * 50');
    arrow(a, '#4dabff', 'a', 3);
    arrow(b, '#ff8f5a', 'b', 3);

    stage.info(
      [
        `a = ${a.$round().toString()}   magnitude ${a.magnitude().toFixed(1)}`,
        `b = ${b.$round().toString()}   a.dot(b) ${a.dot(b).toFixed(0)}`,
        `a.$add(b) = ${sum.$round().toString()}   a.$subtract(b) = ${diff.$round().toString()}`,
        `a.$unit() = ${a.$unit().toArray().map((n) => n.toFixed(2)).join(', ')}`,
      ].join('\n'),
    );
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander();
  stage.say('a.$add( b ), a.$subtract( b ), a.$multiply( 0.5 ), a.$unit()');
  return stage.dispose;
};

export default mount;
