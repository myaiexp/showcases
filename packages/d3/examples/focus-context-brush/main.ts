// Focus + context: a brushX on an overview chart sets the detail chart's time domain
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { walk, type WalkPoint } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height, preview } = stage;
      const data = walk(4 * 365, 0.31, 120); // four years of a daily random walk
      const m = { left: preview ? 30 : 44, right: 10 };
      const focusH = Math.round(height * 0.66); // top: the detail; bottom: the overview
      const ctxTop = focusH + (preview ? 14 : 26);

      const x = d3.scaleUtc(d3.extent(data, (d) => d.date) as [Date, Date], [m.left, width - m.right]);
      const y = d3.scaleLinear([0, (d3.max(data, (d) => d.value) ?? 1) * 1.05], [focusH - 18, 8]);
      const fx = x.copy(); // the focus chart's x scale: its domain follows the brush
      const fy = y.copy();
      const cy = y.copy().range([height - 18, ctxTop]);

      const area = (sx: d3.ScaleTime<number, number>, sy: d3.ScaleLinear<number, number>) =>
        d3
          .area<WalkPoint>()
          .x((d) => sx(d.date))
          .y0(sy(0))
          .y1((d) => sy(d.value))
          .curve(d3.curveMonotoneX);

      const id = `fc-${Math.random().toString(36).slice(2)}`; // gradient and clip ids are page-wide
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      const gradient = svg.append('defs').append('linearGradient').attr('id', `${id}-fill`).attr('x1', 0).attr('x2', 0).attr('y1', 0).attr('y2', 1);
      gradient.append('stop').attr('offset', '0%').attr('stop-color', '#5eb0ff').attr('stop-opacity', 0.85);
      gradient.append('stop').attr('offset', '100%').attr('stop-color', '#5eb0ff').attr('stop-opacity', 0.05);

      // The focus chart clips to its plot area so the zoomed area does not spill over the axis.
      svg.append('clipPath').attr('id', `${id}-clip`).append('rect').attr('x', m.left).attr('y', 0).attr('width', width - m.left - m.right).attr('height', focusH);
      const focusPath = svg.append('path').datum(data).attr('clip-path', `url(#${id}-clip)`).attr('fill', `url(#${id}-fill)`).attr('stroke', '#8ccaff');
      const focusX = svg.append('g').attr('transform', `translate(0,${focusH - 18})`);
      const focusY = svg.append('g').attr('transform', `translate(${m.left},0)`);

      svg.append('path').datum(data).attr('fill', '#5eb0ff').attr('fill-opacity', 0.35).attr('d', area(x, cy));
      svg.append('g').attr('transform', `translate(0,${height - 18})`).call(d3.axisBottom(x).ticks(preview ? 4 : 8));

      // The focus takes the brushed dates, and its y scale fits the values inside them.
      const bisect = d3.bisector((d: WalkPoint) => d.date);
      function focus(domain: [Date, Date]): void {
        fx.domain(domain);
        const visible = data.slice(bisect.left(data, domain[0]), bisect.right(data, domain[1]) + 1);
        fy.domain([0, (d3.max(visible, (d) => d.value) ?? 1) * 1.08]).nice();
        focusPath.attr('d', area(fx, fy));
        focusX.call(d3.axisBottom(fx).ticks(preview ? 4 : 9));
        focusY.call(d3.axisLeft(fy).ticks(preview ? 3 : 6));
      }

      // brushX on the overview: its selection, in pixels, inverts to a date range for the focus.
      const brush = d3
        .brushX<undefined>()
        .extent([[m.left, ctxTop], [width - m.right, height - 18]])
        .on('brush end', ({ selection }: d3.D3BrushEvent<undefined>) => {
          const [a = 0, b = 0] = (selection as [number, number] | null) ?? x.range();
          focus([x.invert(a), x.invert(b)]);
        });
      const gb = svg.append('g').call(brush);
      gb.selectAll('.selection').attr('fill', '#ffd166').attr('fill-opacity', 0.25).attr('stroke', '#ffd166');

      const start = x(d3.utcMonth.offset(data[0]?.date ?? new Date(), 9));
      const span = (width - m.left - m.right) * 0.18;
      gb.call(brush.move, [start, start + span]);
      stage.root.append(svg.node()!);

      // Cards slide the brushed window along the four years with brush.move in a transition.
      if (preview) {
        stage.every(2200, (i) => {
          const a = m.left + (((i * 0.21) % 0.8) * (width - m.left - m.right));
          gb.transition().duration(1600).call(brush.move, [a, a + span]);
        });
      }
    },
    { height: 460 },
  );

export default mount;
