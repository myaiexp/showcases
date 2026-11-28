// Maunga Whau as filled contour bands, with a single contour as rising water
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { volcano } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    async (stage) => {
      const { width: n, height: m, values } = await volcano(); // 87 × 61 heights in metres
      const { width, height } = stage;

      // Contours are GeoJSON in grid units; geoIdentity scales and centres them in the box.
      const k = Math.min(width / n, (height - 22) / m);
      const path = d3.geoPath(d3.geoIdentity().scale(k).translate([(width - n * k) / 2, 2]));

      const [lo = 94, hi = 195] = d3.extent(values);
      const color = d3.scaleSequential([lo, hi], d3.interpolateMagma);
      const contours = d3.contours().size([n, m]).thresholds(d3.range(95, 200, 5));

      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      svg
        .append('g')
        .attr('stroke', '#000')
        .attr('stroke-opacity', 0.3)
        .selectAll('path')
        .data(contours(values))
        .join('path')
        .attr('d', path)
        .attr('fill', (d) => color(d.value));

      // The water is one contour, recomputed for each level: everything below it is flooded.
      const sea = d3.contours().size([n, m]);
      const water = svg
        .append('path')
        .attr('fill', '#3d9be9')
        .attr('fill-opacity', 0.55)
        .attr('stroke', '#cfe8ff')
        .attr('stroke-width', 1.2);
      const label = svg
        .append('text')
        .attr('x', width / 2)
        .attr('y', height - 6)
        .attr('text-anchor', 'middle')
        .attr('fill', 'currentColor')
        .attr('font-size', stage.preview ? 11 : 13);

      // A contour covers values ≥ its threshold. Negate the heights and the contour at −level
      // covers every cell at or below the water line.
      const depths = values.map((v) => -v);
      function flood(level: number): void {
        water.attr('d', path(sea.contour(depths, -level)));
        const under = d3.mean(values, (v) => +(v <= level)) ?? 0;
        label.text(`water level ${Math.round(level)} m · ${d3.format('.0%')(under)} of the map flooded`);
      }

      // A d3.timer raises and lowers the water; in the full view, the pointer's height sets it.
      const levelAt = d3.scaleLinear([height - 22, 0], [lo, hi]).clamp(true);
      let held: number | null = null;
      svg
        .on('pointermove', (event) => (held = levelAt(d3.pointer(event)[1])))
        .on('pointerleave', () => (held = null));
      stage.own(
        d3.timer((elapsed) => {
          const t = (1 - Math.cos((elapsed / 9000) * 2 * Math.PI)) / 2;
          flood(held ?? lo + (hi - lo - 8) * t);
        }),
      );

      stage.root.append(svg.node()!);
    },
    { height: 460 },
  );

export default mount;
