// Arc: cornerRadius, padAngle and padRadius
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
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
      const R = Math.min(width, height) / 2 - 12;
      const g = svg.append('g').attr('transform', `translate(${width / 2},${height / 2})`);
      const slices = d3.pie<number>().sort(null)([5, 3, 4, 2, 6, 3, 1, 4]);
      const color = d3.scaleSequential(d3.interpolateSinebow).domain([0, slices.length]);
      const ring = g.append('circle').attr('fill', 'none').attr('stroke', '#ffffff55').attr('stroke-dasharray', '2 3');
      const paths = g.selectAll('path').data(slices).join('path').attr('fill', (_, i) => color(i)).attr('fill-opacity', 0.9);
      const note = svg.append('text').attr('x', 10).attr('y', height - 10).attr('fill', '#fff').attr('font-family', 'monospace').attr('font-size', 11);

      function draw(corner: number, pad: number, padRadius: number): void {
        const arc = d3.arc<d3.PieArcDatum<number>>().innerRadius(R * 0.5).outerRadius(R).cornerRadius(corner).padAngle(pad).padRadius(padRadius);
        paths.attr('d', (d) => arc(d));
        ring.attr('r', padRadius);
        note.text(stage.preview ? `cornerRadius(${corner.toFixed(0)})` : `arc().cornerRadius(${corner.toFixed(0)}).padAngle(${pad.toFixed(3)}).padRadius(${padRadius.toFixed(0)})`);
      }
      if (stage.bar) {
        let v = [10, 0.04, R * 0.75];
        const set = (i: number) => (x: number): void => { v[i] = x; draw(v[0]!, v[1]!, v[2]!); };
        slider(stage.bar, 'cornerRadius', [0, 40, 1], v[0]!, set(0));
        slider(stage.bar, 'padAngle', [0, 0.2, 0.002], v[1]!, set(1));
        slider(stage.bar, 'padRadius', [0, Math.round(R * 1.2), 1], v[2]!, set(2));
        draw(v[0]!, v[1]!, v[2]!);
        v = [...v];
      } else stage.own(d3.timer((t) => draw(12 + 10 * Math.sin(t / 900), 0.07 + 0.06 * Math.sin(t / 1300), R * (0.8 + 0.4 * Math.sin(t / 1900)))));
    },
    { height: 420 },
  );

export default mount;
