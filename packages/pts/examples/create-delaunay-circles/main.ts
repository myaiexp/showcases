// Delaunay triangles with their circumcircles: delaunay(false) returns every triangle and its circle
import { CanvasSpace, Create, Num, type DelaunayShape, type Pt } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'No site is ever inside another triangle\'s circle. The pointer is a site too: move it and the circles re-form.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0d1120', retina: true }));
  const form = space.getForm();

  let sites: Pt[] = [];
  let showCircles = true;

  space.add({
    start: () => {
      Num.seed('create-delaunay-circles');
      sites = Create.distributeRandom(space.innerBound, stage.preview ? 14 : 24).map((p) => p.clone());
    },
    animate: (time) => {
      const mesh = Create.delaunay([...sites, space.pointer]);
      // false: return whole DelaunayShape records {i, j, k, triangle, circle}, not just the triangles
      const shapes = mesh.delaunay(false) as DelaunayShape[];
      shapes.forEach((s, n) => {
        const hue = (n * 37 + time / 40) % 360;
        if (showCircles) form.strokeOnly(`hsla(${hue},80%,65%,0.35)`, 1).circle(s.circle);
        form.fill(`hsla(${hue},70%,55%,0.10)`).stroke(`hsla(${hue},80%,70%,0.8)`, 1.5).polygon(s.triangle);
      });
      form.fillOnly('#f4f1e8').points(sites, 2.5, 'circle');
      form.fillOnly('#ffd166').point(space.pointer, 4, 'circle');
      stage.info(`${sites.length + 1} sites → ${shapes.length} triangles, each with its circumcircle`);
    },
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander({ speed: 1.1 });
  stage.toggle('Circumcircles', { checked: showCircles, onChange: (v) => (showCircles = v) });
  stage.say(stage.preview ? 'delaunay(false): triangle + circle' : 'Create.delaunay(pts).delaunay(false) → {triangle, circle}');
  return stage.dispose;
};

export default mount;
