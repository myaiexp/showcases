// The US in geoAlbersUsa (insets for Alaska and Hawaii)
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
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
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      stage.root.append(svg.node()!);
      const us = countries.features.find((f) => f.properties.name === 'United States of America')!;
      // geoAlbersUsa has a fixed layout for scale 1070 in a 975 × 610 box; scale and translate fit it to ours.
      const k = Math.min(width / 975, height / 610);
      const projection = d3.geoAlbersUsa().scale(1070 * k).translate([width / 2, height / 2]);
      const path = d3.geoPath(projection);
      svg.append('path').attr('d', path(d3.geoGraticule10())).attr('fill', 'none').attr('stroke', mapColors.grid);
      svg.append('path').attr('d', path(us)).attr('fill', mapColors.land).attr('stroke', '#a9d1b8').attr('stroke-width', 0.8);
      const probe = svg.append('circle').attr('r', 6).attr('fill', mapColors.accent).attr('stroke', '#fff').attr('display', 'none');
      const label = svg.append('text').attr('x', 10).attr('y', height - 10).attr('fill', '#e8eef7').attr('font-size', stage.preview ? 10 : 13).attr('font-family', 'ui-monospace, monospace');

      function at(x: number, y: number): void {
        const ll = projection.invert!([x, y]);
        probe.attr('display', ll ? null : 'none').attr('cx', x).attr('cy', y);
        label.text(ll ? `invert → [${ll[0].toFixed(1)}°, ${ll[1].toFixed(1)}°]` : 'invert → null (not in the US)');
        label.attr('fill', ll ? '#e9c46a' : '#e76f51');
      }
      svg.on('pointermove', (e) => at(...d3.pointer(e)));
      at(width * 0.5, height * 0.5);
      if (stage.preview) {
        const ghost = stage.ghost();
        const route = d3.range(0, 2 * Math.PI, 0.25).map((a): [number, number] => [width * (0.5 + 0.46 * Math.cos(a)), height * (0.5 + 0.42 * Math.sin(a))]);
        void (async () => {
          while (stage.alive) await ghost.glide(svg.node()!, route, 7000);
        })();
      }
    },
    { height: 460 },
  );

export default mount;
