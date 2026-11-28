// Reordering: raise, lower, insert, clone, order, remove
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
      const colors = d3.scaleSequential(d3.interpolateRainbow).domain([0, 8]);
      const cw = Math.min(90, width / 5);
      const ch = height * 0.5;
      const g = svg.append('g').attr('transform', `translate(${Math.max(10, width / 2 - 2.7 * cw * 0.55)},${height * 0.18})`) as unknown as d3.Selection<SVGGElement, number, null, undefined>;
      const note = svg.append('text').attr('x', 10).attr('y', height - 14).attr('fill', '#fff').attr('font-family', 'monospace').attr('font-size', stage.preview ? 10 : 13);
      let n = 0;
      const card = (parent: d3.Selection<SVGGElement, number, null, undefined>, id: number): d3.Selection<SVGGElement, number, null, undefined> => {
        const c = parent.append('g').datum(id);
        c.append('rect').attr('width', cw).attr('height', ch).attr('rx', 8).attr('fill', colors(id)).attr('stroke', '#000').attr('stroke-opacity', 0.4);
        c.append('text').attr('x', cw / 2).attr('y', ch / 2).attr('text-anchor', 'middle').attr('dy', '0.35em').attr('font-size', 22).attr('fill', '#111').attr('font-weight', 700).text(id);
        return c;
      };
      const layout = (): void => {
        g.selectAll<SVGGElement, number>('g').transition().duration(450).attr('transform', (_, i) => `translate(${i * cw * 0.55},${(i % 2) * 14})`);
      };
      for (; n < 5; n++) card(g, n);
      layout();
      const nth = (k: number): d3.Selection<SVGGElement, number, null, undefined> => g.select<SVGGElement>(`g:nth-child(${k})`);
      const steps: [string, () => void][] = [
        ['nth(2).raise()', () => nth(2).raise()],
        ['nth(4).lower()', () => nth(4).lower()],
        ['g.insert(() => card.node(), "g:nth-child(3)")', () => { const c = card(g, n++); g.insert(() => c.node(), 'g:nth-child(3)'); }],
        ['nth(1).clone(true)', () => { nth(1).clone(true).select('text').text('copy'); }],
        ['nth(2).remove()', () => nth(2).remove()],
        ['g.selectAll("g").sort((a, b) => id(a) - id(b)).order()', () => g.selectAll<SVGGElement, number>('g').sort((a, b) => a - b).order()],
      ];
      let i = 0;
      const next = (): void => {
        if (g.selectAll('g').size() > 7) g.select('g').remove();
        const [text, fn] = steps[i++ % steps.length]!;
        fn();
        layout();
        note.text(text);
      };
      if (stage.bar) button(stage.bar, 'next call', next);
      next();
      stage.every(stage.preview ? 1300 : 2000, next);
    },
    { height: 300 },
  );

export default mount;
