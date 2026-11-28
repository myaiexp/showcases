// Line: defined and gaps
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { button, toggle } from '../../shared/controls.ts';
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
      const m = { t: 24, r: 14, b: 26, l: 34 };
      const x = d3.scaleLinear([0, 59], [m.l, width - m.r]);
      const y = d3.scaleLinear([0, 100], [height - m.b, m.t]);
      svg.append('g').attr('transform', `translate(0,${height - m.b})`).call(d3.axisBottom(x).ticks(6));
      svg.append('g').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(4));
      const area = svg.append('path').attr('fill', '#4cc9f0').attr('fill-opacity', 0.15);
      const path = svg.append('path').attr('fill', 'none').attr('stroke', '#4cc9f0').attr('stroke-width', 2.5);
      const dots = svg.append('g');
      const note = svg.append('text').attr('x', m.l).attr('y', 14).attr('fill', '#9aa3b2').attr('font-size', 11);
      let seed = 4;

      function draw(useDefined: boolean): void {
        const noise = d3.randomNormal.source(d3.randomLcg(seed))(0, 6);
        const missing = d3.randomUniform.source(d3.randomLcg(seed + 100))(0, 1);
        const walk = 55 + 0;
        let level = walk;
        const data = d3.range(60).map((i) => {
          level = Math.max(8, Math.min(92, level + noise()));
          return { i, v: Math.floor(i / 6) % 3 === 1 && missing() < 0.85 ? NaN : level };
        });
        const line = d3.line<{ i: number; v: number }>().x((d) => x(d.i)).y((d) => y(d.v)).curve(d3.curveMonotoneX);
        const areaGen = d3.area<{ i: number; v: number }>().x((d) => x(d.i)).y0(y(0)).y1((d) => y(d.v)).curve(d3.curveMonotoneX);
        if (useDefined) {
          line.defined((d) => !Number.isNaN(d.v));
          areaGen.defined((d) => !Number.isNaN(d.v));
          path.attr('d', line(data));
          area.attr('d', areaGen(data));
        } else {
          const kept = data.filter((d) => !Number.isNaN(d.v));
          path.attr('d', line(kept));
          area.attr('d', areaGen(kept));
        }
        dots.selectAll('circle').data(data.filter((d) => !Number.isNaN(d.v))).join('circle').attr('r', 2.5).attr('fill', '#fff').attr('cx', (d) => x(d.i)).attr('cy', (d) => y(d.v));
        note.text(useDefined ? 'line.defined((d) => !isNaN(d.v))' : 'data.filter(…) — the gap is gone');
      }
      let on = true;
      draw(on);
      if (stage.bar) {
        toggle(stage.bar, 'use defined', true, (v) => draw((on = v)));
        button(stage.bar, 'new series', () => { seed++; draw(on); });
      } else stage.every(2200, (i) => { if (i % 2 === 0) seed++; draw((on = i % 2 === 0)); });
    },
    { height: 320 },
  );

export default mount;
