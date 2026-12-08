// Group.op and Group.ops turn a Group (a noun) into functions that act on it
import { CanvasSpace, Create, Group, Num, Polygon, Pt } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the pointer: it joins the group, and the hull, centroid and area are asked again.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();
  const home: Pt[] = [];
  let pts: Pt[] = [];

  space.add({
    start: () => {
      Num.seed('group-op');
      const area = space.innerBound.clone().scale(0.6, space.center);
      pts = Array.from(Create.distributeRandom(area, stage.preview ? 18 : 30));
      pts.forEach((p) => home.push(p.clone()));
    },
    animate: (time) => {
      if (!pts.length) return;
      const t = time / 1000;
      pts.forEach((p, i) => p.to(home[i]!.$add(Math.sin(t + i) * 12, Math.cos(t * 0.8 + i * 1.3) * 12)));
      const group = Group.fromPtArray([...pts, space.pointer]);

      // op: apply the Group as the first argument now, call the function later
      const makeRubberBand = group.op(Polygon.convexHull);
      // ops: the same for a list of functions
      const fns = group.ops([Polygon.centroid, Polygon.area]);
      const hull = makeRubberBand() as Group;
      const centre = fns[0]!() as Pt;
      const area = fns[1]!() as number;

      form.fill('rgba(77,171,255,0.12)').stroke('#4dabff', 2).polygon(hull);
      form.fillOnly('rgba(255,255,255,0.6)').points(group, 2.5, 'circle');
      form.fillOnly('#ffd166').points(hull, 4, 'circle');
      form.strokeOnly('#ffd166', 2).line([centre.$subtract(8, 0), centre.$add(8, 0)]).line([centre.$subtract(0, 8), centre.$add(0, 8)]);
      form.fillOnly('#ff5a7a').point(space.pointer, 5, 'circle');
      stage.info(`makeRubberBand() -> hull of ${hull.length} Pts\nops[0]() -> ${centre.$round().toString()}\nops[1]() -> ${Math.round(area)}`);
    },
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander({ speed: 0.9 });
  stage.say('group.op( Polygon.convexHull ), group.ops( [ centroid, area ] )');
  return stage.dispose;
};

export default mount;
