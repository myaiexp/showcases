// Events: on, pointer, pointers and dispatch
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
      const pad = svg.append('rect').attr('width', width).attr('height', height).attr('fill', '#ffffff08').style('cursor', 'crosshair');
      const hair = svg.append('g').attr('pointer-events', 'none').attr('display', 'none');
      hair.append('line').attr('class', 'h').attr('x1', 0).attr('x2', width).attr('stroke', '#4cc9f0').attr('stroke-opacity', 0.5);
      hair.append('line').attr('class', 'v').attr('y1', 0).attr('y2', height).attr('stroke', '#4cc9f0').attr('stroke-opacity', 0.5);
      const readout = svg.append('text').attr('x', 10).attr('y', height - 10).attr('fill', '#fff').attr('font-family', 'monospace').attr('font-size', 12).text('move the pointer · click to drop a dot');
      const dots = svg.append('g');
      let clicks = 0;

      // a custom event: every dot hears "ping" and pulses its own ring
      function ping(): void {
        dots.selectAll('g.dot').dispatch('ping');
      }
      pad
        .on('pointermove.cross', (event: PointerEvent) => {
          const [px, py] = d3.pointer(event);
          hair.attr('display', null);
          hair.select('.h').attr('y1', py).attr('y2', py);
          hair.select('.v').attr('x1', px).attr('x2', px);
          const all = d3.pointers(event);
          readout.text(`d3.pointer → [${px.toFixed(0)}, ${py.toFixed(0)}]   d3.pointers → ${all.length} point${all.length === 1 ? '' : 's'}   clicks ${clicks}`);
        })
        .on('pointerleave.cross', () => hair.attr('display', 'none'))
        .on('click.dot', (event: MouseEvent) => {
          const [px, py] = d3.pointer(event);
          clicks++;
          const dot = dots.append('g').attr('class', 'dot').attr('transform', `translate(${px},${py})`);
          dot.append('circle').attr('r', 5).attr('fill', d3.interpolateRainbow(Math.random()));
          const ring = dot.append('circle').attr('r', 5).attr('fill', 'none').attr('stroke', '#fff').attr('stroke-opacity', 0);
          dot.on('ping', () => ring.attr('r', 5).attr('stroke-opacity', 0.9).transition().duration(900).attr('r', 28).attr('stroke-opacity', 0));
          if (dots.selectAll('g.dot').size() > 14) dots.select('g.dot').remove();
        })
        .on('click.log', () => readout.text(`click.dot + click.log ran · ${clicks}`));

      stage.every(1600, ping);
      if (stage.preview) {
        const g = stage.ghost();
        const node = pad.node()!;
        const run = async (): Promise<void> => {
          for (const [px, py] of [[70, 60], [200, 110], [120, 150]] as const) {
            await g.glide(node, [[px - 30, py - 10], [px, py]], 500);
            g.click(node, px, py);
          }
        };
        stage.every(5200, () => void run());
        void run();
      }
    },
    { height: 340 },
  );

export default mount;
