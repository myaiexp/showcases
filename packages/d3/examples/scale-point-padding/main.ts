// Point scale: dot plot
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
      const m = { t: 34, r: 14, b: 30, l: 14 };
      const data: [string, number][] = [['Mercury', 4879], ['Venus', 12104], ['Earth', 12742], ['Mars', 6779], ['Jupiter', 139820], ['Saturn', 116460], ['Uranus', 50724], ['Neptune', 49244]];
      const names = data.map((d) => d[0]);
      const x = d3.scalePoint(names, [m.l, width - m.r]);
      const y = d3.scaleSqrt([0, 140000], [height - m.b, m.t]);
      const colour = d3.scaleSequential(d3.interpolateYlOrRd).domain([0, 140000]);
      const stems = svg.append('g').selectAll('line').data(data).join('line').attr('stroke', '#ffffff40').attr('y1', y(0)).attr('y2', (d) => y(d[1]));
      const dots = svg.append('g').selectAll('circle').data(data).join('circle').attr('r', 6).attr('fill', (d) => colour(d[1])).attr('cy', (d) => y(d[1]));
      const labs = svg.append('g').selectAll('text').data(data).join('text').attr('y', height - 10).attr('text-anchor', 'middle').attr('font-size', stage.preview ? 8 : 11).attr('fill', 'currentColor').text((d) => (stage.preview ? d[0].slice(0, 3) : d[0]));
      const note = svg.append('text').attr('x', 8).attr('y', 14).attr('fill', '#9aa3b2').attr('font-size', 11).text('');

      function draw(padding: number, align: number): void {
        x.padding(padding).align(align).range([m.l, width - m.r]);
        const px = (d: [string, number]): number => x(d[0]) ?? 0;
        stems.attr('x1', px).attr('x2', px);
        dots.attr('cx', px);
        labs.attr('x', px);
        note.text(stage.preview ? `padding(${padding.toFixed(2)}) · step ${x.step().toFixed(0)}px` : `scalePoint().padding(${padding.toFixed(2)}).align(${align.toFixed(2)}) · step ${x.step().toFixed(0)}px`);
      }
      let p = 0.5;
      let a = 0.5;
      if (stage.bar) {
        slider(stage.bar, 'padding', [0, 2, 0.05], p, (v) => draw((p = v), a));
        slider(stage.bar, 'align', [0, 1, 0.05], a, (v) => draw(p, (a = v)));
        draw(p, a);
      } else stage.own(d3.timer((t) => draw(0.8 + 0.8 * Math.sin(t / 1000), 0.5)));
    },
    { height: 340 },
  );

export default mount;
