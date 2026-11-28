// zoom.constrain, wheelDelta and filter
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { select, toggle } from '../../shared/controls.ts';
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
      const view = svg.append('g');
      view.append('g').attr('stroke', '#ffffff20').selectAll('line').data(d3.range(-20, 60)).join('line').attr('x1', (d) => d * 40).attr('x2', (d) => d * 40).attr('y1', -800).attr('y2', 1600);
      view.append('g').attr('stroke', '#ffffff20').selectAll('line').data(d3.range(-20, 40)).join('line').attr('y1', (d) => d * 40).attr('y2', (d) => d * 40).attr('x1', -800).attr('x2', 2400);
      view.append('g').selectAll('rect').data(d3.range(30)).join('rect').attr('x', (i) => 40 * ((i * 7) % 15)).attr('y', (i) => 40 * ((i * 5) % 9)).attr('width', 40).attr('height', 40).attr('fill', (i) => d3.interpolateRainbow(i / 30)).attr('fill-opacity', 0.7);
      const note = svg.append('text').attr('x', 8).attr('y', height - 8).attr('fill', '#fff').attr('font-family', 'monospace').attr('font-size', 11);
      let snap = true;
      let sens = 1;
      let shiftOnly = false;
      const zoom = d3.zoom<SVGSVGElement, undefined>().scaleExtent([0.25, 10])
        .constrain((transform, extent, translateExtent) => {
          const t = d3.zoomIdentity.translate(snap ? Math.round(transform.x / 40) * 40 : transform.x, snap ? Math.round(transform.y / 40) * 40 : transform.y).scale(transform.k);
          void extent; void translateExtent;
          return t;
        })
        .wheelDelta((event: WheelEvent) => (-event.deltaY * (event.deltaMode === 1 ? 0.05 : event.deltaMode ? 1 : 0.002) * sens))
        .filter((event: Event) => (!(event as WheelEvent).ctrlKey || event.type === 'wheel') && (!shiftOnly || event.type !== 'wheel' || (event as WheelEvent).shiftKey) && !(event as MouseEvent).button)
        .on('zoom', (e) => { view.attr('transform', e.transform.toString()); note.text(`x ${e.transform.x.toFixed(0)} · y ${e.transform.y.toFixed(0)} · k ${e.transform.k.toFixed(2)} ${snap ? '· constrain snaps x, y to 40' : ''}`); });
      svg.call(zoom);
      if (stage.bar) {
        toggle(stage.bar, 'constrain: snap pan to grid', true, (v) => { snap = v; svg.call(zoom.transform, d3.zoomTransform(svg.node()!)); });
        select(stage.bar, 'wheelDelta', ['1×', '2×', '0.5×'], '1×', (v) => { sens = v === '2×' ? 2 : v === '0.5×' ? 0.5 : 1; });
        toggle(stage.bar, 'filter: wheel needs Shift', false, (v) => { shiftOnly = v; });
      } else {
        const g = stage.ghost();
        const node = svg.node()!;
        stage.every(900, (i) => { g.wheel(node, width / 2, height / 2, i % 6 < 3 ? -120 : 120); if (i % 4 === 0) void g.drag(node, [[width / 2, height / 2], [width / 2 + 53, height / 2 + 29]], 400); });
      }
    },
    { height: 360 },
  );

export default mount;
