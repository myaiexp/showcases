// brush: filtering a scatter plot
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
      const m = { t: 22, r: 12, b: 26, l: 32 };
      const normal = d3.randomNormal.source(d3.randomLcg(12))(0, 1);
      const pts = d3.range(stage.preview ? 220 : 420).map(() => { const g = Math.floor(normal() * 0 + (Math.abs(normal()) * 3) % 3); return { x: normal() * 0.9 + g * 1.4, y: normal() * 0.9 - g * 0.8 + 0.8 * Math.sin(g) }; });
      const x = d3.scaleLinear(d3.extent(pts, (d) => d.x) as [number, number], [m.l, width - m.r]).nice();
      const y = d3.scaleLinear(d3.extent(pts, (d) => d.y) as [number, number], [height - m.b, m.t]).nice();
      svg.append('g').attr('transform', `translate(0,${height - m.b})`).call(d3.axisBottom(x).ticks(6));
      svg.append('g').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(5));
      const dots = svg.append('g').selectAll('circle').data(pts).join('circle').attr('cx', (d) => x(d.x)).attr('cy', (d) => y(d.y)).attr('r', 3.2).attr('fill', '#667').attr('fill-opacity', 0.8);
      const note = svg.append('text').attr('x', m.l + 4).attr('y', 14).attr('fill', '#fff').attr('font-family', 'monospace').attr('font-size', 11);
      const brush = d3.brush<undefined>().extent([[m.l, m.t], [width - m.r, height - m.b]]).on('start brush end', ({ selection }) => {
        const s = selection as [[number, number], [number, number]] | null;
        const inside = (d: { x: number; y: number }): boolean => !!s && x(d.x) >= s[0][0] && x(d.x) <= s[1][0] && y(d.y) >= s[0][1] && y(d.y) <= s[1][1];
        dots.attr('fill', (d) => (inside(d) ? '#ffd60a' : '#667')).attr('r', (d) => (inside(d) ? 4.2 : 3.2)).attr('fill-opacity', (d) => (!s || inside(d) ? 0.95 : 0.4));
        note.text(s ? `${pts.filter(inside).length} of ${pts.length} points · brushSelection ${s.flat().map((v) => v.toFixed(0))}` : `${pts.length} points · drag to brush`);
      });
      const gb = svg.append('g').call(brush);
      gb.select('.selection').attr('fill', '#ffd60a').attr('fill-opacity', 0.15).attr('stroke', '#ffd60a');
      note.text('drag to brush');
      const spots: [[number, number], [number, number]][] = [[[0.15, 0.2], [0.5, 0.7]], [[0.45, 0.1], [0.9, 0.55]], [[0.05, 0.5], [0.4, 0.95]]];
      const frame = (k: number): [[number, number], [number, number]] => { const s = spots[k % spots.length]!; return [[x.range()[0]! + s[0][0] * (x.range()[1]! - x.range()[0]!), y.range()[1]! + s[0][1] * (y.range()[0]! - y.range()[1]!)], [x.range()[0]! + s[1][0] * (x.range()[1]! - x.range()[0]!), y.range()[1]! + s[1][1] * (y.range()[0]! - y.range()[1]!)]]; };
      let k = 0;
      const move = (): void => void gb.transition().duration(1200).call(brush.move as never, frame(k++));
      move();
      stage.every(2000, () => { if (stage.preview) move(); });
      if (stage.bar) button(stage.bar, 'brush.move to a spot', move);
    },
    { height: 380 },
  );

export default mount;
