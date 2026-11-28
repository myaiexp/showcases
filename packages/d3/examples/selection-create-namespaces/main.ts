// Namespaces: d3.create, d3.creator and prefixes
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
      // a detached svg:g built with d3.create, then moved into the page in one step
      const badge = d3.create('svg:g');
      const draw = d3.creator('svg:circle'); // a function that makes a circle in the SVG namespace
      const circle = d3.select(draw.call(badge.node() as Element) as SVGCircleElement).attr('r', 26).attr('fill', '#4cc9f0');
      badge.append(() => circle.node());
      badge.append('svg:text').attr('text-anchor', 'middle').attr('dy', '0.35em').attr('fill', '#111').attr('font-weight', 700).text('svg');
      svg.append(() => badge.attr('transform', `translate(60,${height / 2 - 30})`).node());

      const names = ['svg:circle', 'xlink:title', 'xml:lang', 'html:div', 'xmlns:foo'];
      const rows = svg.append('g').attr('transform', 'translate(120,24)').attr('font-family', 'monospace').attr('font-size', stage.preview ? 9 : 12);
      const shown = stage.preview ? names.slice(0, 5) : names;
      rows.selectAll('text').data(shown).join('text').attr('y', (_, i) => i * (stage.preview ? 17 : 24)).attr('fill', '#e8e8e8')
        .text((d) => {
          const ns = d3.namespace(d);
          return typeof ns === 'string' ? `namespace("${d}") = "${ns}"` : `namespace("${d}") = {space: …${String(ns.space).slice(-12)}, local: ${ns.local}}`;
        });
      const keys = Object.keys(d3.namespaces);
      svg.append('text').attr('x', 120).attr('y', height - 12).attr('fill', '#9aa3b2').attr('font-size', 11).text(`d3.namespaces: ${keys.join(', ')}`);
      // a ring that pulses so a card is alive
      const ring = svg.append('circle').attr('cx', 60).attr('cy', height / 2 - 30).attr('fill', 'none').attr('stroke', '#4cc9f0');
      stage.own(d3.timer((t) => ring.attr('r', 26 + ((t / 40) % 24)).attr('stroke-opacity', 1 - ((t / 40) % 24) / 24)));
      void width;
    },
    { height: 220 },
  );

export default mount;
