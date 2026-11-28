// brush.move: snapping to bands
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
      const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const random = d3.randomUniform.source(d3.randomLcg(6))(20, 100);
      const values = names.map(() => random());
      const m = { l: 14, r: 14 };
      const x = d3.scaleBand(names, [m.l, width - m.r]).padding(0.15);
      const y = d3.scaleLinear([0, 100], [height - 60, 30]);
      const bars = svg.append('g').selectAll('rect').data(names).join('rect').attr('x', (d) => x(d)!).attr('width', x.bandwidth()).attr('y', (_, i) => y(values[i]!)).attr('height', (_, i) => y(0) - y(values[i]!)).attr('fill', '#667');
      svg.append('g').attr('transform', `translate(0,${height - 60})`).call(d3.axisBottom(x).tickSize(0));
      const note = svg.append('text').attr('x', m.l).attr('y', 16).attr('fill', '#fff').attr('font-family', 'monospace').attr('font-size', 11);
      const edges = names.map((n) => x(n)! - (x.step() - x.bandwidth()) / 2);
      const snap = (s: [number, number]): [number, number] => {
        const i0 = d3.bisectCenter(edges, s[0]);
        const i1 = Math.max(i0 + 1, d3.bisectCenter([...edges, width - m.r + (x.step() - x.bandwidth()) / 2], s[1]));
        return [edges[i0]!, i1 >= edges.length ? width - m.r + (x.step() - x.bandwidth()) / 2 : edges[i1]!];
      };
      const brush = d3.brushX<undefined>().extent([[m.l, 20], [width - m.r, height - 30]]).on('brush end', (event: d3.D3BrushEvent<undefined>) => {
        const s = event.selection as [number, number] | null;
        if (!s) { bars.attr('fill', '#667'); note.text('drag to select months'); return; }
        const chosen = names.filter((n) => x(n)! + x.bandwidth() / 2 >= s[0] && x(n)! + x.bandwidth() / 2 <= s[1]);
        bars.attr('fill', (d) => (chosen.includes(d) ? '#ffd60a' : '#667'));
        note.text(chosen.length ? `${chosen[0]}–${chosen[chosen.length - 1]} · total ${d3.sum(chosen, (c) => values[names.indexOf(c)]!).toFixed(0)}` : 'nothing selected');
        // only snap after a person finished a gesture, never in answer to our own move
        if (event.type === 'end' && event.sourceEvent) {
          const t = snap(s);
          if (Math.abs(t[0] - s[0]) > 0.5 || Math.abs(t[1] - s[1]) > 0.5) d3.select(gbNode).transition().duration(250).call(brush.move as never, t);
        }
      });
      const gb = svg.append('g').call(brush);
      const gbNode = gb.node()!;
      gb.select('.selection').attr('fill', '#ffd60a').attr('fill-opacity', 0.15).attr('stroke', '#ffd60a');
      let k = 0;
      const go = (): void => { const a = (k * 3) % 8; k++; gb.transition().duration(900).call(brush.move as never, [edges[a]! + 3, edges[a + 3]! - 3]).transition().delay(500).duration(500).call(brush.move as never, [edges[a]!, edges[a + 3]!]); };
      go();
      stage.every(2800, () => { if (stage.preview) go(); });
    },
    { height: 300 },
  );

export default mount;
