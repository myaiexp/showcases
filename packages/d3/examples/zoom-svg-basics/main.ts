// zoom on SVG: pan, zoom and limits
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const svg = d3
        .create('svg')
        .attr('width', width)
        .attr('height', height)
        .attr('viewBox', [0, 0, width, height])
        .attr('font-family', 'system-ui, sans-serif')
        .attr('font-size', stage.preview ? 10 : 12);
      stage.root.append(svg.node()!);
      const world = [width, height] as const;
      const random = d3.randomUniform.source(d3.randomLcg(9))(0, 1);
      const view = svg.append('g');
      view.append('rect').attr('width', world[0]).attr('height', world[1]).attr('fill', '#ffffff06').attr('stroke', '#ffffff40');
      view.append('g').attr('stroke', '#ffffff10').selectAll('line').data(d3.range(0, world[0] + 1, 40)).join('line').attr('x1', (d) => d).attr('x2', (d) => d).attr('y2', world[1]);
      view.append('g').attr('stroke', '#ffffff10').selectAll('line').data(d3.range(0, world[1] + 1, 40)).join('line').attr('y1', (d) => d).attr('y2', (d) => d).attr('x2', world[0]);
      const color = d3.scaleSequential(d3.interpolateRainbow);
      view.append('g').selectAll('circle').data(d3.range(80)).join('circle').attr('cx', () => random() * world[0]).attr('cy', () => random() * world[1]).attr('r', () => 4 + random() * 12).attr('fill', () => color(random())).attr('fill-opacity', 0.8);
      view.append('text').attr('x', 8).attr('y', 18).attr('fill', '#fff').attr('font-size', 12).text('content');
      const note = svg.append('text').attr('x', 8).attr('y', height - 8).attr('fill', '#fff').attr('font-family', 'monospace').attr('font-size', 11);
      const zoom = d3.zoom<SVGSVGElement, undefined>()
        .scaleExtent([0.7, 8])
        .translateExtent([[-40, -40], [world[0] + 40, world[1] + 40]])
        .on('zoom', (event) => { view.attr('transform', event.transform.toString()); const t = d3.zoomTransform(svg.node()!); note.text(`k ${t.k.toFixed(2)} · x ${t.x.toFixed(0)} · y ${t.y.toFixed(0)}  (scaleExtent [0.7, 8])`); });
      svg.call(zoom);
      const tour = [d3.zoomIdentity.translate(-width * 0.8, -height * 0.4).scale(3), d3.zoomIdentity.translate(-width * 0.2, -height * 0.9).scale(2.4), d3.zoomIdentity.scale(0.8).translate(width * 0.1, height * 0.1), d3.zoomIdentity];
      let k = 0;
      const go = (): void => void svg.transition().duration(1400).call(zoom.transform, tour[k++ % tour.length]!);
      if (stage.bar) button(stage.bar, 'reset', () => svg.transition().duration(500).call(zoom.transform, d3.zoomIdentity));
      else { go(); stage.every(2200, go); }
    },
    { height: 380 },
  );

export default mount;
