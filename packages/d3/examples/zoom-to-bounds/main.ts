// Zoom to a bounding box
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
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
      const normal = d3.randomNormal.source(d3.randomLcg(19))(0, 1);
      const centres: [number, number][] = [[0.2, 0.3], [0.7, 0.25], [0.45, 0.7], [0.85, 0.7], [0.12, 0.8]].map(([a, b]) => [a! * width, b! * height]);
      const color = d3.scaleOrdinal([0, 1, 2, 3, 4], d3.schemeSet2);
      const view = svg.append('g');
      const bg = view.append('rect').attr('width', width).attr('height', height).attr('fill', '#ffffff04');
      const clusters = view.selectAll('g').data(centres).join('g');
      clusters.each(function (c, i) {
        const s = Math.min(width, height) * (0.05 + 0.025 * i);
        d3.select(this).selectAll('circle').data(d3.range(30)).join('circle').attr('r', 3).attr('cx', () => c[0] + normal() * s).attr('cy', () => c[1] + normal() * s).attr('fill', color(i)).attr('fill-opacity', 0.85);
      });
      const zoom = d3.zoom<SVGSVGElement, undefined>().scaleExtent([1, 12]).extent([[0, 0], [width, height]]).translateExtent([[0, 0], [width, height]]).on('zoom', (e) => {
        view.attr('transform', e.transform.toString());
        clusters.selectAll('circle').attr('r', 3 / Math.sqrt(e.transform.k) + 0.5);
      });
      svg.call(zoom);
      function zoomTo(i: number | null): void {
        if (i === null) { svg.transition().duration(900).call(zoom.transform, d3.zoomIdentity); return; }
        const box = (clusters.nodes()[i] as SVGGElement).getBBox();
        const k = Math.min(12, 0.85 / Math.max(box.width / width, box.height / height));
        const t = d3.zoomIdentity.translate(width / 2, height / 2).scale(k).translate(-(box.x + box.width / 2), -(box.y + box.height / 2));
        svg.transition().duration(900).call(zoom.transform, t);
      }
      clusters.style('cursor', 'zoom-in').on('click', (event, d) => { event.stopPropagation(); zoomTo(centres.indexOf(d)); });
      bg.on('click', () => zoomTo(null));
      const note = svg.append('text').attr('x', 8).attr('y', 16).attr('fill', '#9aa3b2').attr('font-size', 11).text('click a cluster to zoom to its bounding box · click the background to go back');
      void note;
      if (stage.preview) stage.every(1800, (i) => zoomTo(i % 2 ? null : (i / 2) % centres.length));
    },
    { height: 380 },
  );

export default mount;
