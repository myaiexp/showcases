// contours.smooth(false) on the left of a sliding divider, smooth
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { volcano } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    async (stage) => {
      const { values, width: gw, height: gh } = await volcano();
      const { width, height } = stage;
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      stage.root.append(svg.node()!);
      const k = Math.min(width / gw, height / gh) * (stage.preview ? 1.9 : 1.4);
      // Zoom on the crater: shift the grid so the centre of the volcano sits mid-frame.
      const path = d3.geoPath(d3.geoIdentity().scale(k).translate([width / 2 - 44 * k, height / 2 - 30 * k]));
      const [lo, hi] = d3.extent(values) as [number, number];
      const color = d3.scaleSequential(d3.interpolateViridis).domain([lo, hi]);
      const thresholds = d3.range(100, hi, 10);
      const draw = (smooth: boolean, parent: d3.Selection<SVGGElement, undefined, null, undefined>) =>
        parent.selectAll('path').data(d3.contours().size([gw, gh]).smooth(smooth).thresholds(thresholds)(values)).join('path').attr('d', path).attr('fill', (d) => color(d.value)).attr('stroke', '#0b0f14').attr('stroke-width', 0.3);
      const id = `cut-${Math.random().toString(36).slice(2)}`;
      const clipL = svg.append('clipPath').attr('id', id).append('rect').attr('y', 0).attr('height', height).attr('x', 0);
      const rough = svg.append('g').attr('clip-path', `url(#${id})`);
      const smooth = svg.append('g');
      svg.node()!.insertBefore(smooth.node()!, rough.node());
      draw(false, rough);
      draw(true, smooth);
      const bar = svg.append('line').attr('y1', 0).attr('y2', height).attr('stroke', '#fff').attr('stroke-width', 2);
      const t1 = svg.append('text').attr('y', height - 10).attr('fill', '#fff').attr('font-size', stage.preview ? 10 : 13).attr('font-family', 'ui-monospace, monospace').attr('paint-order', 'stroke').attr('stroke', '#0b0f14').attr('stroke-width', 3);
      const set = (f: number): void => {
        const x = f * width;
        clipL.attr('width', x);
        bar.attr('x1', x).attr('x2', x);
        t1.attr('x', 8).text('smooth(false)  |  smooth(true)');
      };
      set(0.5);
      if (stage.bar) slider(stage.bar, 'divider', [0, 1, 0.01], 0.5, set);
      else stage.own(d3.timer((ms) => set(0.5 + 0.4 * Math.sin(ms / 1500))));
    },
    { height: 440 },
  );

export default mount;
