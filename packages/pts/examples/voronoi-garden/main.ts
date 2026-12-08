// Poisson-sampled sites, a Delaunay mesh and its Voronoi cells, rebuilt every frame around the pointer
import { CanvasSpace, Color, Create, Num, Pt, type Group } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the pointer: it is one more site, so the cells around it re-form.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();

  let sites: Pt[] = [];
  let showMesh = true;

  space.add({
    start: () => {
      // Blue-noise sites: random, but never closer than the radius. Seeded, so every visit matches.
      Num.seed('voronoi-garden');
      sites = Create.sampling(space.innerBound, stage.preview ? 26 : 38).map((p) => p.clone());
    },

    animate: (time) => {
      if (!sites.length) return;
      // The pointer joins the sites, so the mesh is re-triangulated each frame.
      const de = Create.delaunay([...sites, space.pointer]);
      const triangles = de.delaunay() as Group[];
      const cells = de.voronoi(space.innerBound);
      const reach = Math.max(space.width, space.height) * 0.6;

      cells.forEach((cell, i) => {
        const d = de[i]!.$subtract(space.pointer).magnitude();
        const near = 1 - Math.min(1, d / reach);
        const hue = (200 + near * 150 + time / 60) % 360;
        const fill = Color.oklch(0.35 + near * 0.45, 0.06 + near * 0.12, hue).toMode('rgb', true);
        form.fillOnly(fill.hex).polygon(cell);
      });
      form.strokeOnly('rgba(10,12,24,0.9)', 2).polygons(cells);

      if (showMesh) form.strokeOnly('rgba(255,255,255,0.12)', 1).polygons(triangles);

      // The cell the pointer owns, and the sites that share an edge with it.
      const last = de.length - 1;
      form.strokeOnly('#fff', 2).polygon(cells[last]!);
      form.fillOnly('#ffd166').points(de.neighborPts(last), 3, 'circle');
      form.fillOnly('rgba(255,255,255,0.55)').points(sites, 1.5, 'circle');
    },
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander({ speed: 1.3 });

  stage.toggle('Delaunay mesh', { checked: showMesh, onChange: (v) => (showMesh = v) });
  stage.say('Create.sampling → Create.delaunay → voronoi(space.innerBound)');
  return stage.dispose;
};

export default mount;
