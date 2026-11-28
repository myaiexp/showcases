// Sequential interpolators
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const ramps: [string, (t: number) => string][] = [
  ['Blues', d3.interpolateBlues], ['Greens', d3.interpolateGreens], ['Greys', d3.interpolateGreys], ['Oranges', d3.interpolateOranges], ['Purples', d3.interpolatePurples], ['Reds', d3.interpolateReds],
  ['Turbo', d3.interpolateTurbo], ['Viridis', d3.interpolateViridis], ['Inferno', d3.interpolateInferno], ['Magma', d3.interpolateMagma], ['Plasma', d3.interpolatePlasma], ['Cividis', d3.interpolateCividis],
  ['Warm', d3.interpolateWarm], ['Cool', d3.interpolateCool], ['CubehelixDefault', d3.interpolateCubehelixDefault],
  ['BuGn', d3.interpolateBuGn], ['BuPu', d3.interpolateBuPu], ['GnBu', d3.interpolateGnBu], ['OrRd', d3.interpolateOrRd], ['PuBuGn', d3.interpolatePuBuGn], ['PuBu', d3.interpolatePuBu],
  ['PuRd', d3.interpolatePuRd], ['RdPu', d3.interpolateRdPu], ['YlGnBu', d3.interpolateYlGnBu], ['YlGn', d3.interpolateYlGn], ['YlOrBr', d3.interpolateYlOrBr], ['YlOrRd', d3.interpolateYlOrRd],
];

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
      const cols = width < 500 ? 3 : 3;
      const rows = Math.ceil(ramps.length / cols);
      const cw = (width - 12) / cols;
      const ch = (height - 8) / rows;
      const n = 48;
      const g = svg.selectAll('g').data(ramps).join('g').attr('transform', (_, i) => `translate(${6 + (i % cols) * cw},${4 + Math.floor(i / cols) * ch})`);
      g.append('text').attr('y', ch * 0.42).attr('fill', 'currentColor').attr('font-size', stage.preview ? 5.5 : 10).text((d) => d[0]);
      g.each(function (d) {
        const x = d3.scaleBand(d3.range(n), [0, cw - 8]);
        d3.select(this).append('g').attr('transform', `translate(0,${ch * 0.5})`).selectAll('rect').data(d3.range(n)).join('rect')
          .attr('x', (i) => x(i)!).attr('width', x.bandwidth() + 0.4).attr('height', ch * 0.42).attr('fill', (i) => d[1](i / (n - 1)));
      });
      // a travelling highlight keeps cards moving and points at one ramp at a time
      const mark = svg.append('rect').attr('fill', 'none').attr('stroke', '#fff').attr('rx', 2).attr('width', cw - 6).attr('height', ch - 2);
      const at = (i: number): void => void mark.attr('x', 4 + (i % cols) * cw).attr('y', 3 + Math.floor(i / cols) * ch);
      at(0);
      stage.every(700, (i) => at(i % ramps.length));
    },
    { height: 440 },
  );

export default mount;
