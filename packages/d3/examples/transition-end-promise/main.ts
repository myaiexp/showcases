// transition.end and transition events
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { button, readout } from '../../shared/controls.ts';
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
      const n = 6;
      const x = d3.scalePoint(d3.range(n).map(String), [50, width - 50]);
      const y0 = height * 0.3;
      const y1 = height * 0.75;
      const dots = svg.selectAll('circle').data(d3.range(n)).join('circle').attr('r', 14).attr('cx', (i) => x(String(i))!).attr('cy', y0).attr('fill', '#4cc9f0');
      const log = stage.bar ? readout(stage.root.parentElement!) : null;
      const lines: string[] = [];
      const say = (s: string): void => { lines.push(s); if (stage.preview) svg.selectAll('text.log').data(lines.slice(-5)).join('text').attr('class', 'log').attr('x', 10).attr('y', (_, i) => height - 56 + i * 12).attr('fill', '#cfd8e3').attr('font-family', 'monospace').attr('font-size', 9).text((d) => d); else log!.textContent = lines.slice(-8).join('\n'); };
      let running = false;
      async function sequence(): Promise<void> {
        if (running) return;
        running = true;
        say('await t1.end()  // drop');
        try {
          await dots.transition().duration(800).delay((_, i) => i * 80).attr('cy', y1).on('start.log', (_, i) => i === 0 && say('  start (first)')).on('end.log', (_, i) => i === n - 1 && say('  end (last)')).end();
          say('t1 resolved → recolour');
          await dots.transition().duration(600).attr('fill', '#f72585').end();
          say('t2 resolved → return');
          await dots.transition().duration(800).delay((_, i) => (n - i) * 60).attr('cy', y0).attr('fill', '#4cc9f0').end();
          say('t3 resolved · done');
        } catch {
          say('rejected: a transition was interrupted');
        }
        running = false;
      }
      void sequence();
      if (stage.bar) {
        button(stage.bar, 'run again', () => void sequence());
        button(stage.bar, 'interrupt mid-way', () => { void sequence(); setTimeout(() => dots.interrupt(), 500); });
      }
      stage.every(5200, () => void sequence());
    },
    { height: 340 },
  );

export default mount;
