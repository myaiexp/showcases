// Drifting lines whose crossings light up, from Line.intersectLines2D
import { CanvasSpace, Group, Line, Num, Polygon, Pt } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the pointer: the yellow line runs from the centre to it, and marks where it crosses each line.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();
  const N = stage.preview ? 5 : 8;

  space.add((time) => {
    const w = space.width;
    const h = space.height;
    const t = time / 1000;
    // family A runs left to right, family B top to bottom; each end drifts on its own sine
    const warm: Group[] = [];
    const cool: Group[] = [];
    for (let i = 0; i < N; i++) {
      const y1 = h * (0.5 + 0.5 * Math.sin(t * 0.37 + i * 0.9));
      const y2 = h * (0.5 + 0.5 * Math.sin(t * 0.29 + i * 1.7 + 1));
      warm.push(new Group(new Pt(-10, y1), new Pt(w + 10, y2)));
      const x1 = w * (0.5 + 0.5 * Math.sin(t * 0.33 + i * 1.3 + 2));
      const x2 = w * (0.5 + 0.5 * Math.sin(t * 0.41 + i * 0.7));
      cool.push(new Group(new Pt(x1, -10), new Pt(x2, h + 10)));
    }

    // every crossing between the two families
    const hits = Line.intersectLines2D(warm, cool);

    // the shape that wraps the crossings
    if (hits.length > 2) form.fillOnly('rgba(120,140,255,0.08)').polygon(Polygon.convexHull(hits));

    form.strokeOnly('rgba(255,150,90,0.75)', 1.4).lines(warm);
    form.strokeOnly('rgba(90,200,255,0.75)', 1.4).lines(cool);

    hits.forEach((p, i) => {
      const near = 1 - Math.min(1, p.$subtract(space.pointer).magnitude() / (w * 0.5));
      const r = 3 + near * 6 + Math.sin(t * 3 + i) * 1.2;
      form.fillOnly('rgba(255,255,255,0.12)').point(p, r * 2.4, 'circle');
      form.fillOnly('#fff').point(p, r * 0.55, 'circle');
    });

    // a single line (centre to pointer) against each of the others
    const probe = new Group(space.center, space.pointer);
    form.strokeOnly('#ffd166', 2).line(probe);
    const spot = [...warm, ...cool]
      .map((ln) => Line.intersectLine2D(probe, ln))
      .filter((p): p is Pt => p !== undefined);
    form.fillOnly('#ffd166').points(spot, 5, 'circle');
    form.strokeOnly('#ffd166', 1.5).points(spot, 11, 'circle');
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander({ speed: 1.1 });
  stage.say('Line.intersectLines2D, Line.intersectLine2D, Polygon.convexHull');
  stage.info(`${N} + ${N} lines, ${N * N} possible crossings. Crossings found are drawn as white dots.`);
  return stage.dispose;
};

export default mount;
