// An SVG file loaded with d3.svg, cloned into a ring and restyled
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// The "file": a petal shape drawn with d3.arc into SVG markup, saved as a Blob in the page.
const petal = d3.arc().cornerRadius(6)({ innerRadius: 6, outerRadius: 40, startAngle: -0.35, endAngle: 0.35 }) ?? '';
const markup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-45 -45 90 90">
  <g class="flower"><path class="petal" d="${petal}" fill="#ffd166"/><circle r="6" fill="#fff"/></g>
</svg>`;

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    async (stage) => {
      const { width, height, preview } = stage;
      const url = URL.createObjectURL(new Blob([markup], { type: 'image/svg+xml' }));
      stage.onCleanup(() => URL.revokeObjectURL(url));

      // d3.svg fetches the text and parses it into a Document; its elements can be adopted.
      const doc = await d3.svg(url);
      const flower = doc.querySelector('.flower');
      if (!flower) throw new Error('no .flower in the loaded SVG');

      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [-width / 2, -height / 2, width, height]);
      const n = 12;
      const r = Math.min(width, height) * (preview ? 0.22 : 0.26);
      const color = d3.scaleSequential([0, n], d3.interpolateRainbow);

      // One clone per petal position, each an imported copy of the loaded <g>, then restyled.
      const ring = svg.append('g');
      const petals = ring
        .selectAll('g')
        .data(d3.range(n))
        .join((enter) => enter.append(() => document.importNode(flower, true) as SVGGElement))
        .attr('transform', (i) => `rotate(${(i * 360) / n}) translate(0,${-r}) scale(${preview ? 0.7 : 1.1})`);
      petals.select('.petal').attr('fill', (i) => color(i));

      svg
        .append('text')
        .attr('y', height / 2 - 10)
        .attr('text-anchor', 'middle')
        .attr('fill', 'currentColor')
        .attr('font-size', preview ? 9 : 12)
        .text(`await d3.svg(url) → ${doc.documentElement.nodeName} document, cloned ×${n}`);

      // The ring turns a twelfth at a time; each petal pulses in turn.
      let turn = 0;
      stage.every(1200, () => {
        turn += 360 / n;
        ring.transition().duration(1000).ease(d3.easeBackOut).attr('transform', `rotate(${turn})`);
        petals
          .select('.petal')
          .transition()
          .delay((i) => i * 60)
          .duration(300)
          .attr('fill', '#fff')
          .transition()
          .duration(600)
          .attr('fill', (i) => color((i + turn / 30) % n));
      });
      stage.root.append(svg.node()!);
    },
    { height: 420 },
  );

export default mount;
