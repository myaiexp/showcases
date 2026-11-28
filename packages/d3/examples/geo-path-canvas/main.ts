// geoPath(projection, context): fill each country by geoArea
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { world } from '../../shared/data.ts';
import { mapColors } from '../../shared/a-geo-data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    async (stage) => {
      const { countries } = await world();
      const { width, height } = stage;
      const { context } = stage.canvas();
      const projection = d3.geoEqualEarth().fitExtent([[4, 4], [width - 4, height - 4]], { type: 'Sphere' });
      const path = d3.geoPath(projection, context);
      const areas = countries.features.map((f) => d3.geoArea(f));
      const color = d3.scaleSequentialQuantile<string>(d3.interpolateYlOrRd).domain(areas);
      const sorted = [...areas].sort(d3.ascending);
      let cut = 0.1;

      function draw(): void {
        const limit = d3.quantileSorted(sorted, cut)!;
        context.clearRect(0, 0, width, height);
        context.beginPath(), path({ type: 'Sphere' }), (context.fillStyle = mapColors.sea), context.fill();
        context.beginPath(), path(d3.geoGraticule10()), (context.strokeStyle = mapColors.grid), context.stroke();
        countries.features.forEach((f, i) => {
          context.beginPath(), path(f);
          context.fillStyle = areas[i]! >= limit ? color(areas[i]!) : '#1b2a3b';
          context.fill();
          context.strokeStyle = mapColors.border;
          context.lineWidth = 0.4;
          context.stroke();
        });
        context.fillStyle = '#fff';
        context.font = `${stage.preview ? 10 : 13}px ui-monospace, monospace`;
        context.fillText(`geoArea ≥ ${limit.toFixed(4)} sr · ${areas.filter((a) => a >= limit).length} countries`, 8, height - 8);
      }
      draw();
      if (stage.bar) slider(stage.bar, 'cut-off (quantile)', [0, 0.98, 0.01], cut, (v) => ((cut = v), draw()));
      else stage.own(d3.timer((ms) => ((cut = 0.9 * (0.5 - 0.5 * Math.cos(ms / 1800))), draw())));
    },
    { height: 460 },
  );

export default mount;
