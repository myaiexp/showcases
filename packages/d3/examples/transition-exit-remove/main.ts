// Enter, update and exit with transitions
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
      const random = d3.randomUniform.source(d3.randomLcg(21))(0, 1);
      const color = d3.scaleSequential(d3.interpolateRainbow).domain([0, 30]);
      const note = svg.append('text').attr('x', 10).attr('y', 16).attr('fill', '#fff').attr('font-family', 'monospace').attr('font-size', 11);
      const g = svg.append('g');
      let ids = d3.range(10);
      let next = 10;
      function update(): void {
        // drop a few, add a few
        ids = ids.filter(() => random() > 0.3);
        for (let k = 0; k < 3 + Math.floor(random() * 3); k++) ids.push(next++);
        ids.sort(d3.ascending);
        const cols = Math.min(ids.length, 8);
        const x = (_: number, i: number): number => 40 + (i % cols) * ((width - 80) / Math.max(1, cols - 1));
        const y = (_: number, i: number): number => height / 2 + (Math.floor(i / cols) - 0.5) * 70;
        const t = d3.transition().duration(800);
        g.selectAll<SVGCircleElement, number>('circle').data(ids, (d) => d).join(
          (enter) => enter.append('circle').attr('r', 0).attr('cx', x).attr('cy', y).attr('fill', (d) => color(d % 30)).call((e) => e.transition(t).attr('r', 18)),
          (up) => up.call((u) => u.transition(t).attr('cx', x).attr('cy', y)),
          (exit) => exit.call((x2) => x2.transition(t).attr('r', 0).style('opacity', 0).remove()),
        );
        note.text(`${ids.length} circles · exit: transition().attr("r", 0).remove()`);
      }
      update();
      if (stage.bar) button(stage.bar, 'update', update);
      stage.every(1900, update);
    },
    { height: 280 },
  );

export default mount;
