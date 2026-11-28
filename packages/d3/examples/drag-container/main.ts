// drag.container: which coordinates
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { toggle } from '../../shared/controls.ts';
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
      const frame = svg.append('g').attr('transform', `translate(${width / 2},${height / 2}) rotate(25) scale(0.8)`);
      const w = Math.min(width, height) * 0.8;
      frame.append('rect').attr('x', -w / 2).attr('y', -w / 2).attr('width', w).attr('height', w).attr('fill', '#ffffff08').attr('stroke', '#4cc9f0');
      frame.append('g').attr('stroke', '#ffffff20').selectAll('line').data(d3.range(-4, 5)).join('line').attr('x1', (d) => (d * w) / 10).attr('x2', (d) => (d * w) / 10).attr('y1', -w / 2).attr('y2', w / 2);
      const ball = frame.append('circle').attr('r', 16).attr('fill', '#f72585').datum({ x: 0, y: 0 }).attr('cx', 0).attr('cy', 0).style('cursor', 'grab');
      const note = svg.append('text').attr('x', 10).attr('y', 16).attr('fill', '#fff').attr('font-family', 'monospace').attr('font-size', 11);
      let useParent = true;
      const behaviour = d3.drag<SVGCircleElement, { x: number; y: number }>()
        .container(function () { return useParent ? (this.parentNode as SVGGElement) : (svg.node() as SVGSVGElement); })
        .on('drag', function (event, d) { d.x = event.x; d.y = event.y; d3.select(this).attr('cx', d.x).attr('cy', d.y); });
      ball.call(behaviour);
      const setNote = (): void => void note.text(useParent ? 'container: the parent <g> (default) → the circle sticks to the pointer' : 'container: the <svg> → x, y ignore the group’s transform');
      setNote();
      if (stage.bar) toggle(stage.bar, 'container is the parent group', true, (v) => { useParent = v; setNote(); });
      else {
        const g = stage.ghost();
        const node = ball.node()!;
        const R = w * 0.3;
        const run = async (i: number): Promise<void> => {
          useParent = i % 2 === 0;
          setNote();
          const here = [+node.getAttribute('cx')!, +node.getAttribute('cy')!] as [number, number];
          await g.drag(node, [here, [R * Math.cos(i), R * Math.sin(i)], [-R * Math.sin(i), R * Math.cos(i)]], 1100);
        };
        stage.every(1700, (i) => void run(i));
      }
    },
    { height: 360 },
  );

export default mount;
