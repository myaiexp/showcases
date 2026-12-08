// Voronoi cells shaded by Polygon.area while every site slides to its cell's centroid: Lloyd relaxation
import { CanvasSpace, Color, Create, Geom, Num, Polygon, type Pt } from 'pts';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Cells start uneven (hot = big). Each frame every site moves toward the centroid of its cell, and the areas even out.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0d1018', retina: true }));
  const form = space.getForm();

  let sites: Pt[] = [];
  let runs = 0;
  let rate = 0.12;
  let frames = 0;

  const restart = (): void => {
    Num.seed('create-lloyd-relax-' + runs++);
    sites = Create.distributeRandom(space.innerBound, stage.preview ? 26 : 60).map((p) => p.clone());
    frames = 0;
  };

  space.add({
    start: restart,
    animate: () => {
      if (!sites.length) return;
      const de = Create.delaunay(sites);
      de.delaunay(); // voronoi() needs the mesh built first
      const cells = de.voronoi(space.innerBound);
      const areas = cells.map((c) => Polygon.area(c));
      const mean = areas.reduce((a, b) => a + b, 0) / areas.length;
      const spread = Math.sqrt(areas.reduce((a, b) => a + (b - mean) ** 2, 0) / areas.length) / mean;

      cells.forEach((cell, i) => {
        const k = Num.clamp((areas[i]! / mean - 0.5) / 1.5, 0, 1);
        form.fillOnly(Color.oklch(0.38 + k * 0.4, 0.12, 270 - k * 240).toMode('rgb', true).hex).polygon(cell);
        // Move the site part of the way to the centroid of its own cell.
        sites[i]!.to(Geom.interpolate(sites[i]!, Geom.centroid(cell), rate));
      });
      form.strokeOnly('rgba(10,12,20,0.9)', 1.5).polygons(cells);
      form.fillOnly('#fff').points(sites, 2, 'circle');
      stage.info(`${sites.length} cells  spread of cell areas (std / mean) ${spread.toFixed(3)}`);
      if (++frames > (stage.preview ? 320 : 480)) restart();
    },
  });

  space.bindMouse().bindTouch().play();
  stage.slider('Step', { min: 0.02, max: 0.5, step: 0.01, value: rate, onInput: (v) => (rate = v) });
  stage.button('Restart', { onClick: restart });
  stage.say(stage.preview ? 'voronoi + Polygon.area + centroid' : 'Delaunay.voronoi(bound) → Polygon.area, Geom.centroid → move the site');
  return stage.dispose;
};

export default mount;
