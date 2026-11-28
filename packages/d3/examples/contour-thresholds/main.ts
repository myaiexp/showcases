// contours.thresholds as a count, an array and three generators, as outlines
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { select } from '../../shared/controls.ts';
import { volcano } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const modes = ['count 5', 'ticks array', 'thresholdSturges', 'thresholdScott', 'thresholdFreedmanDiaconis', 'every 5 m'] as const;
type Mode = (typeof modes)[number];

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    async (stage) => {
      const { values, width: gw, height: gh } = await volcano();
      const { width, height } = stage;
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      stage.root.append(svg.node()!);
      const k = Math.min(width / gw, (height - 26) / gh);
      const path = d3.geoPath(d3.geoIdentity().scale(k).translate([(width - gw * k) / 2, 26 + (height - 26 - gh * k) / 2]));
      const [lo, hi] = d3.extent(values) as [number, number];
      const color = d3.scaleSequential(d3.interpolateTurbo).domain([lo, hi]);
      const g = svg.append('g').attr('fill', 'none').attr('stroke-linejoin', 'round');
      const label = svg.append('text').attr('x', 8).attr('y', 17).attr('fill', '#fff').attr('font-size', stage.preview ? 10 : 13).attr('font-family', 'ui-monospace, monospace');

      // The contour layout calls a threshold function with the values only: Scott and Freedman-Diaconis also want min and max.
      const scott = (v: ArrayLike<number>): number => d3.thresholdScott(v, d3.min(Array.from(v))!, d3.max(Array.from(v))!);
      const freedman = (v: ArrayLike<number>): number => d3.thresholdFreedmanDiaconis(v, d3.min(Array.from(v))!, d3.max(Array.from(v))!);

      function draw(mode: Mode): void {
        const t: number | number[] | d3.ThresholdCountGenerator<number> =
          mode === 'count 5' ? 5 : mode === 'ticks array' ? d3.ticks(lo, hi, 12) : mode === 'every 5 m' ? d3.range(95, hi, 5) : mode === 'thresholdSturges' ? d3.thresholdSturges : mode === 'thresholdScott' ? scott : freedman;
        const data = d3.contours().size([gw, gh]).thresholds(t as number)(values);
        label.text(stage.preview ? `${mode} → ${data.length} levels` : `thresholds(${mode}) → ${data.length} levels`);
        g.selectAll<SVGPathElement, d3.ContourMultiPolygon>('path').data(data, (d) => d.value).join('path').attr('d', path).attr('stroke', (d) => color(d.value)).attr('stroke-width', 1.2);
      }
      draw(modes[0]);
      if (stage.bar) select(stage.bar, 'thresholds', modes, modes[0], draw);
      else stage.every(1400, (i) => draw(modes[i % modes.length]!));
    },
    { height: 460 },
  );

export default mount;
