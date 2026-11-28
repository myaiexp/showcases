// The drag event object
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
      const half = stage.preview ? width * 0.45 : width * 0.58;
      const trail = svg.append('path').attr('fill', 'none').attr('stroke', '#f72585').attr('stroke-opacity', 0.5).attr('stroke-width', 2);
      const pts: [number, number][] = [];
      const ball = svg.append('circle').attr('cx', half / 2).attr('cy', height / 2).attr('r', 24).attr('fill', '#4cc9f0').style('cursor', 'grab').datum({ x: half / 2, y: height / 2 });
      svg.append('line').attr('x1', half + 10).attr('x2', half + 10).attr('y1', 10).attr('y2', height - 10).attr('stroke', '#ffffff25');
      const table = svg.append('g').attr('transform', `translate(${half + 24},24)`).attr('font-family', 'monospace').attr('font-size', stage.preview ? 9 : 12);
      const fields = ['type', 'x', 'y', 'dx', 'dy', 'subject', 'identifier', 'active', 'sourceEvent'];
      const rows = table.selectAll('text').data(fields).join('text').attr('y', (_, i) => i * (stage.preview ? 15 : 22)).attr('fill', '#9aa3b2').text((d) => d);
      void rows;
      const vals = table.selectAll('text.v').data(fields).join('text').attr('class', 'v').attr('x', stage.preview ? 62 : 92).attr('y', (_, i) => i * (stage.preview ? 15 : 22)).attr('fill', '#fff');
      const show = (e: d3.D3DragEvent<SVGCircleElement, { x: number; y: number }, { x: number; y: number }>): void => {
        const v: Record<string, string> = { type: e.type, x: e.x.toFixed(0), y: e.y.toFixed(0), dx: e.dx.toFixed(0), dy: e.dy.toFixed(0), subject: `{x: ${e.subject.x.toFixed(0)}, y: ${e.subject.y.toFixed(0)}}`, identifier: String(e.identifier), active: String(e.active), sourceEvent: e.sourceEvent?.type ?? 'none' };
        vals.text((d) => v[d] ?? '');
      };
      ball.call(
        d3.drag<SVGCircleElement, { x: number; y: number }>()
          .on('start', function (event) {
            d3.select(this).attr('fill', '#f72585').style('cursor', 'grabbing');
            pts.length = 0;
            show(event);
            // event.on adds listeners that live only for this gesture
            event.on('drag.trail', (e: typeof event) => { pts.push([e.x, e.y]); trail.attr('d', d3.line()(pts)); });
          })
          .on('drag', function (event, d) { d.x = Math.min(half - 24, Math.max(24, event.x)); d.y = event.y; d3.select(this).attr('cx', d.x).attr('cy', d.y); show(event); })
          .on('end', function (event) { d3.select(this).attr('fill', '#4cc9f0').style('cursor', 'grab'); show(event); }),
      );
      show({ type: 'idle', x: half / 2, y: height / 2, dx: 0, dy: 0, subject: { x: half / 2, y: height / 2 }, identifier: 'mouse', active: 0, sourceEvent: null } as never);
      if (stage.preview) {
        const g = stage.ghost();
        const node = ball.node()!;
        stage.every(2200, (i) => { const x = half / 2 + 40 * Math.cos(i), y = height / 2; void g.drag(node, [[half / 2 + 0, height / 2], [x + 20, y - 50], [x - 40, y + 40], [half / 2, height / 2]], 1500); });
      }
    },
    { height: 340 },
  );

export default mount;
