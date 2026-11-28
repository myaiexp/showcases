// Brush options: extent, filter, key modifiers
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { button, slider, toggle } from '../../shared/controls.ts';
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
      const pad = 40;
      svg.append('rect').attr('width', width).attr('height', height).attr('fill', 'none');
      const area = svg.append('rect').attr('x', pad).attr('y', pad).attr('width', width - 2 * pad).attr('height', height - 2 * pad).attr('fill', '#ffffff08').attr('stroke', '#ffffff40').attr('stroke-dasharray', '4 4');
      svg.append('text').attr('x', pad).attr('y', pad - 10).attr('fill', '#9aa3b2').attr('font-size', 11).text('extent([[40, 40], [w - 40, h - 40]])');
      void area;
      const note = svg.append('text').attr('x', 10).attr('y', height - 12).attr('fill', '#fff').attr('font-family', 'monospace').attr('font-size', 11);
      const opts = { shift: false, keys: true, handle: 6, left: true };
      const brush = d3.brush<undefined>().extent([[pad, pad], [width - pad, height - pad]]).handleSize(opts.handle)
        .on('brush end', ({ selection }) => { note.text(`brushSelection → ${selection ? JSON.stringify((selection as number[][]).map((p) => p.map(Math.round))) : 'null'}`); });
      const gb = svg.append('g');
      function configure(): void {
        brush.keyModifiers(opts.keys).handleSize(opts.handle).filter((event: MouseEvent) => (!opts.left || !event.button) && (!opts.shift || event.shiftKey));
        gb.call(brush);
        gb.selectAll('.handle').attr('fill', '#f72585').attr('fill-opacity', 0.8);
        gb.select('.selection').attr('fill', '#4cc9f0').attr('fill-opacity', 0.2).attr('stroke', '#4cc9f0');
      }
      configure();
      gb.call(brush.move, [[pad + 30, pad + 20], [pad + 160, pad + 90]]);
      if (stage.bar) {
        toggle(stage.bar, 'keyModifiers (shift/alt)', true, (v) => { opts.keys = v; configure(); });
        toggle(stage.bar, 'filter: left button only', true, (v) => { opts.left = v; configure(); });
        toggle(stage.bar, 'filter: require Shift to start', false, (v) => { opts.shift = v; configure(); });
        slider(stage.bar, 'handleSize', [2, 20, 1], opts.handle, (v) => { opts.handle = v; configure(); });
        button(stage.bar, 'brush.clear', () => gb.call(brush.clear));
      } else {
        const sizes = [[[0.1, 0.15], [0.45, 0.6]], [[0.3, 0.3], [0.9, 0.85]], [[0.55, 0.1], [0.8, 0.4]]] as const;
        stage.every(1800, (i) => {
          const s = sizes[i % sizes.length]!;
          gb.transition().duration(900).call(brush.move as never, [[pad + s[0][0] * (width - 2 * pad), pad + s[0][1] * (height - 2 * pad)], [pad + s[1][0] * (width - 2 * pad), pad + s[1][1] * (height - 2 * pad)]]);
        });
      }
    },
    { height: 320 },
  );

export default mount;
