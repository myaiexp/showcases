// The ten points nearest the pointer, ordered around it and closed into a B-spline blob
import { CanvasSpace, Create, Curve, Geom, Num, type Group, type Pt } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each frame the pointer picks its ten nearest points; a closed B-spline through their middle wraps them.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0d1018', retina: true }));
  const form = space.getForm();

  let pts: Group;
  let count = 10;

  space.add({
    start: () => {
      Num.seed('curve-nearest-bspline');
      pts = Create.distributeRandom(space.innerBound, stage.preview ? 60 : 110);
    },
    animate: () => {
      if (!pts) return;
      const here = space.pointer;
      // sort by squared distance to the pointer, then keep the first few
      const near = [...pts].sort((a, b) => a.$subtract(here).magnitudeSq() - b.$subtract(here).magnitudeSq()).slice(0, count);
      // order them around the pointer so the curve does not cross itself, then close it with the first 3 anchors again
      const ring = Geom.sortEdges(near.map((p) => p.clone())) as Pt[];
      const anchors = [...ring, ...ring.slice(0, 3)];
      const blob = Curve.bspline(anchors, 12);

      form.fill('rgba(120,200,255,0.12)').stroke('#7fd3ff', 2.5).polygon(blob);
      form.fillOnly('rgba(255,255,255,0.35)').points(pts, 2, 'circle');
      form.fillOnly('#ffd166').points(near, 3.5, 'circle');
      form.strokeOnly('rgba(255,255,255,0.2)', 1).polygon(ring);
      form.fillOnly('#fff').point(here, 4, 'circle');
      stage.info(`${count} nearest of ${pts.length} points → ${ring.length} anchors (+3 to close) → ${blob.length} curve points`);
    },
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander({ speed: 1.2 });
  stage.slider('Nearest points', { min: 4, max: 24, step: 1, value: count, onInput: (v) => (count = v) });
  stage.say(stage.preview ? 'sort → sortEdges → Curve.bspline' : 'pts.sort by distance → Geom.sortEdges → Curve.bspline(anchors)');
  return stage.dispose;
};

export default mount;
