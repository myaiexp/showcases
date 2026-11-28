// Every curve on one set of points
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
      const curves: [string, d3.CurveFactory][] = [
        ['Basis', d3.curveBasis], ['BasisClosed', d3.curveBasisClosed], ['BasisOpen', d3.curveBasisOpen], ['BumpX', d3.curveBumpX], ['BumpY', d3.curveBumpY],
        ['Bundle', d3.curveBundle as unknown as d3.CurveFactory], ['Cardinal', d3.curveCardinal], ['CardinalClosed', d3.curveCardinalClosed], ['CardinalOpen', d3.curveCardinalOpen], ['CatmullRom', d3.curveCatmullRom],
        ['CatmullRomClosed', d3.curveCatmullRomClosed], ['CatmullRomOpen', d3.curveCatmullRomOpen], ['Linear', d3.curveLinear], ['LinearClosed', d3.curveLinearClosed], ['MonotoneX', d3.curveMonotoneX],
        ['MonotoneY', d3.curveMonotoneY], ['Natural', d3.curveNatural], ['Step', d3.curveStep], ['StepAfter', d3.curveStepAfter], ['StepBefore', d3.curveStepBefore],
      ];
      const cols = width < 500 ? 5 : 5;
      const rows = 4;
      const cw = width / cols;
      const ch = height / rows;
      const pts: [number, number][] = [[0.08, 0.7], [0.25, 0.25], [0.42, 0.62], [0.58, 0.2], [0.72, 0.8], [0.84, 0.35], [0.94, 0.55]];
      const color = d3.scaleSequential(d3.interpolateRainbow).domain([0, curves.length]);
      const cells = svg.selectAll('g').data(curves).join('g').attr('transform', (_, i) => `translate(${(i % cols) * cw},${Math.floor(i / cols) * ch})`);
      cells.append('rect').attr('x', 2).attr('y', 2).attr('width', cw - 4).attr('height', ch - 4).attr('rx', 4).attr('fill', '#ffffff08');
      cells.each(function (d, i) {
        const line = d3.line().curve(d[1]).x((p) => p[0] * cw).y((p) => 12 + p[1] * (ch - 22));
        const g = d3.select(this);
        g.append('path').attr('d', line(pts)).attr('fill', 'none').attr('stroke', color(i)).attr('stroke-width', 2);
        g.selectAll('circle').data(pts).join('circle').attr('r', 2).attr('fill', '#fff').attr('cx', (p) => p[0] * cw).attr('cy', (p) => 12 + p[1] * (ch - 22));
      });
      cells.append('text').attr('x', 6).attr('y', 12).attr('fill', 'currentColor').attr('font-size', stage.preview ? 6.5 : 10).text((d) => d[0]);
      const mark = svg.append('rect').attr('width', cw - 4).attr('height', ch - 4).attr('rx', 4).attr('fill', 'none').attr('stroke', '#fff');
      const at = (i: number): void => void mark.attr('x', (i % cols) * cw + 2).attr('y', Math.floor((i / cols) % rows) * ch + 2);
      at(0);
      stage.every(700, (i) => at(i % curves.length));
    },
    { height: 420 },
  );

export default mount;
