// d3.ribbon fed two hand-made angle objects, animated by a timer
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

interface End { a0: number; a1: number; r: number }
interface Rib { source: End; target: End }

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [-width / 2, -height / 2, width, height]);
      stage.root.append(svg.node()!);
      const R = Math.min(width, height) / 2 - 16;
      let pad = 0.04, shrink = 0;

      // Accessors read the angles and radii off our own shape, so no chord layout is needed.
      const ribbon = d3.ribbon<Rib, End>().startAngle((d) => d.a0).endAngle((d) => d.a1).radius((d) => d.r).padAngle(() => pad);
      const sourceRing = d3.arc<End>().innerRadius((d) => d.r).outerRadius((d) => d.r + 8).startAngle((d) => d.a0).endAngle((d) => d.a1);
      const g = svg.append('g');
      g.append('circle').attr('r', R).attr('fill', 'none').attr('stroke', '#233044');
      const path = g.append('path').attr('fill', '#4c9be8').attr('fill-opacity', 0.65).attr('stroke', '#9cc8f5');
      const s = g.append('path').attr('fill', '#e9c46a');
      const t = g.append('path').attr('fill', '#e76f51');
      const note = svg.append('text').attr('x', -width / 2 + 10).attr('y', -height / 2 + 18).attr('fill', '#9db4d0').attr('font-size', stage.preview ? 10 : 12).attr('font-family', 'ui-monospace, monospace');

      function draw(ms: number): void {
        const w = 0.5 + 0.35 * Math.sin(ms / 1700);
        const s0 = ms / 2200;
        const rib: Rib = {
          source: { a0: s0, a1: s0 + w, r: R - shrink },
          target: { a0: s0 + 2.6 + Math.sin(ms / 1300), a1: s0 + 2.6 + Math.sin(ms / 1300) + 1.1 - w, r: R },
        };
        ribbon.sourceRadius(() => R - shrink).targetRadius(() => R);
        path.attr('d', ribbon(rib) as unknown as string);
        s.attr('d', sourceRing(rib.source));
        t.attr('d', sourceRing(rib.target));
        note.text(stage.preview ? 'd3.ribbon()' : `sourceRadius ${Math.round(R - shrink)}  targetRadius ${Math.round(R)}  padAngle ${pad.toFixed(2)}`);
      }
      stage.own(d3.timer(draw));
      if (stage.bar) {
        slider(stage.bar, 'padAngle', [0, 0.3, 0.01], pad, (v) => (pad = v));
        slider(stage.bar, 'source radius cut', [0, 120, 1], shrink, (v) => (shrink = v));
      }
    },
    { height: 460 },
  );

export default mount;
