// Ordinal scale: domain, range and unknown
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { toggle, button } from '../../shared/controls.ts';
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
      const fruits = ['apple', 'pear', 'plum', 'fig', 'lime', 'kiwi', 'date', 'quince', 'melon', 'peach'];
      const range = ['#4cc9f0', '#f72585', '#ffd60a'];
      // three colours for ten names: the range repeats; domain is learnt on first use
      const implicit = d3.scaleOrdinal<string, string>(range);
      const fixed = d3.scaleOrdinal<string, string>().domain(['apple', 'pear', 'plum']).range(range).unknown('#555');
      const cols = [
        { title: 'implicit (default)', scale: implicit, x: 16 },
        { title: 'unknown("#555")', scale: fixed, x: width / 2 + 8 },
      ];
      const rowH = Math.min(26, (height - 50) / 5);
      svg.append('text').attr('x', 8).attr('y', 14).attr('fill', '#9aa3b2').attr('font-size', 11).text('values asked in turn → colour');
      let seen = 0;
      const tag = svg.append('g').selectAll('text').data(cols).join('text').attr('x', (d) => d.x).attr('y', 36).attr('fill', '#9aa3b2').attr('font-size', 11).text((d) => d.title);
      void tag;
      const lists = svg.append('g').selectAll('g').data(cols).join('g').attr('transform', (d) => `translate(${d.x},48)`);

      function ask(): void {
        const name = fruits[seen++ % fruits.length]!;
        if (seen > fruits.length) {
          implicit.domain([]);
          seen = 1;
          lists.selectAll('g.row').remove();
        }
        lists.each(function (d) {
          const row = d3.select(this).append('g').attr('class', 'row').attr('transform', `translate(0,${((seen - 1) % 5) * rowH + Math.floor((seen - 1) / 5) * 0})`);
          row.append('rect').attr('width', 18).attr('height', rowH - 6).attr('rx', 3).attr('fill', d.scale(name));
          row.append('text').attr('x', 26).attr('y', (rowH - 6) / 2).attr('dy', '0.35em').attr('fill', '#fff').text(name);
        });
      }
      void toggle;
      if (stage.bar) button(stage.bar, 'ask next name', () => ask());
      ask();
      stage.every(stage.preview ? 700 : 1500, () => {
        if (seen % 5 === 0) lists.selectAll('g.row').remove();
        ask();
      });
    },
    { height: 220 },
  );

export default mount;
