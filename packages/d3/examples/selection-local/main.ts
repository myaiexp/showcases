// Local variables: d3.local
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
      const hue = d3.local<number>();           // a per-node variable, inherited by descendants
      const side = Math.min(width, height) - 24;
      const root = svg.append('g').attr('transform', `translate(${(width - side) / 2},12)`);
      const label = svg.append('text').attr('x', 10).attr('y', height - 8).attr('fill', '#fff').attr('font-family', 'monospace').attr('font-size', stage.preview ? 10 : 12);

      // five nested squares: each inset from the last, all <g> with a <rect>
      let parent = root as unknown as d3.Selection<SVGGElement, unknown, null, undefined>;
      const nodes: d3.Selection<SVGGElement, unknown, null, undefined>[] = [];
      for (let i = 0; i < 5; i++) {
        const g = parent.append('g').attr('transform', i ? `translate(${side * 0.09},${side * 0.09})` : null);
        g.append('rect').attr('width', side * Math.pow(0.82, i)).attr('height', side * Math.pow(0.82, i)).attr('rx', 6);
        nodes.push(g as unknown as d3.Selection<SVGGElement, unknown, null, undefined>);
        parent = g as unknown as d3.Selection<SVGGElement, unknown, null, undefined>;
      }
      function paint(): void {
        // hue.get(node) reads the nearest ancestor (or the node itself) that has a value
        root.selectAll<SVGRectElement, unknown>('rect').each(function () {
          const h = hue.get(this) ?? 210;
          d3.select(this).transition().duration(600).attr('fill', d3.hcl(h, 52, 40 + 7 * (this.parentNode as Element).querySelectorAll('g').length).formatHex());
        });
      }
      function step(i: number): void {
        const ops: [string, () => void][] = [
          ['hue.set(nodes[0], 20)', () => hue.set(nodes[0]!.node()!, 20)],
          ['hue.set(nodes[2], 140)', () => hue.set(nodes[2]!.node()!, 140)],
          ['hue.set(nodes[4], 290)', () => hue.set(nodes[4]!.node()!, 290)],
          ['hue.remove(nodes[2])  // falls back to nodes[0]', () => hue.remove(nodes[2]!.node()!)],
          ['hue.set(nodes[0], 90)', () => hue.set(nodes[0]!.node()!, 90)],
          ['hue.remove(nodes[4]); hue.remove(nodes[0])', () => { hue.remove(nodes[4]!.node()!); hue.remove(nodes[0]!.node()!); }],
        ];
        const [text, fn] = ops[i % ops.length]!;
        fn();
        label.text(text);
        paint();
      }
      let i = 0;
      if (stage.bar) button(stage.bar, 'next', () => step(i++));
      step(i++);
      stage.every(stage.preview ? 1100 : 1900, () => step(i++));
    },
    { height: 380 },
  );

export default mount;
