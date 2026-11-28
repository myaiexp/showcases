// drag.clickDistance: drag or click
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
      const cx = width / 2;
      const cy = height / 2;
      const ring = svg.append('circle').attr('cx', cx).attr('cy', cy).attr('fill', 'none').attr('stroke', '#ffd60a').attr('stroke-dasharray', '4 4');
      const ball = svg.append('circle').attr('cx', cx).attr('cy', cy).attr('r', 18).attr('fill', '#4cc9f0').style('cursor', 'pointer');
      const read = svg.append('text').attr('x', 10).attr('y', 18).attr('fill', '#fff').attr('font-family', 'monospace').attr('font-size', 12);
      let clicks = 0;
      let drags = 0;
      let dist = 10;
      const behaviour = d3.drag<SVGCircleElement, undefined>().on('start', function () { d3.select(this).attr('fill', '#f72585'); })
        .on('drag', function (event) { d3.select(this).attr('cx', event.x).attr('cy', event.y); })
        .on('end', function () { drags++; d3.select(this).attr('fill', '#4cc9f0').transition().duration(400).attr('cx', cx).attr('cy', cy); show(); });
      ball.call(behaviour.clickDistance(dist));
      ball.on('click', () => { clicks++; ball.attr('r', 24).transition().duration(300).attr('r', 18); show(); });
      function show(): void {
        ring.attr('cx', cx).attr('cy', cy).attr('r', 18 + dist);
        read.text(`clickDistance(${dist}) · clicks ${clicks} · drags ${drags} · dashed ring = the distance that still counts as a click`);
      }
      show();
      if (stage.bar) slider(stage.bar, 'clickDistance', [0, 60, 1], dist, (v) => { dist = v; ball.call(behaviour.clickDistance(v)); show(); });
      else {
        const g = stage.ghost();
        const node = ball.node()!;
        stage.every(1500, (i) => { const far = i % 2 ? 50 : 6; void g.drag(node, [[cx, cy], [cx + far, cy + far / 2]], 400); });
      }
    },
    { height: 300 },
  );

export default mount;
