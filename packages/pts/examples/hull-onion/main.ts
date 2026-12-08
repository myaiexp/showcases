// Polygon.convexHull applied over and over peels a cloud of Pts like an onion
import { CanvasSpace, Create, Group, Num, Polygon, Pt } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the pointer: it is one more Pt in the cloud, and the layers re-form around it.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();
  const home: Pt[] = [];
  let pts: Pt[] = [];

  space.add({
    start: () => {
      Num.seed('hull-onion');
      pts = Array.from(Create.distributeRandom(space.innerBound.clone().scale(0.85, space.center), stage.preview ? 50 : 90));
      pts.forEach((p) => home.push(p.clone()));
    },
    animate: (time) => {
      if (!pts.length) return;
      pts.forEach((p, i) => p.to(home[i]!.$add(Math.sin(time / 1100 + i) * 8, Math.cos(time / 1300 + i * 1.7) * 8)));
      let rest: Pt[] = [...pts, space.pointer];
      let layer = 0;
      // hull of what is left, then remove the hull's Pts and go again
      while (rest.length >= 3 && layer < 12) {
        const hull = Polygon.convexHull(Group.fromPtArray(rest));
        form.fill(`hsla(${200 + layer * 22},70%,55%,0.08)`).stroke(`hsl(${200 + layer * 22},75%,62%)`, 1.5).polygon(hull);
        rest = rest.filter((p) => !hull.includes(p));
        layer++;
      }
      form.fillOnly('rgba(255,255,255,0.7)').points(pts, 2, 'circle');
      form.fillOnly('#ffd166').point(space.pointer, 5, 'circle');
      stage.info(`${layer} layers peeled from ${pts.length + 1} Pts`);
    },
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander();
  stage.say('Polygon.convexHull( pts ) repeated');
  return stage.dispose;
};

export default mount;
