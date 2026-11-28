// A drawing assembled from d3.path commands
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { button, slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      stage.root.append(svg.node()!);
      const split = stage.preview ? 0.5 : 0.55;
      const s = Math.min(width * split, height) / 100; // the drawing is laid out on a 100 × 100 grid
      const ox = 10, oy = (height - 100 * s) / 2;
      const P = (x: number, y: number): [number, number] => [Math.round((ox + x * s) * 10) / 10, Math.round((oy + y * s) * 10) / 10];

      // Each step applies one path command; running steps 0..k rebuilds the path so far.
      const steps: { code: string; run: (p: d3.Path) => void }[] = [
        { code: 'moveTo(10, 70)', run: (p) => p.moveTo(...P(10, 70)) },
        { code: 'lineTo(90, 70)', run: (p) => p.lineTo(...P(90, 70)) },
        { code: 'quadraticCurveTo(84, 84, 70, 86)', run: (p) => p.quadraticCurveTo(...P(84, 84), ...P(70, 86)) },
        { code: 'lineTo(30, 86)', run: (p) => p.lineTo(...P(30, 86)) },
        { code: 'quadraticCurveTo(16, 84, 10, 70)', run: (p) => p.quadraticCurveTo(...P(16, 84), ...P(10, 70)) },
        { code: 'closePath()', run: (p) => p.closePath() },
        { code: 'moveTo(50, 66)', run: (p) => p.moveTo(...P(50, 66)) },
        { code: 'lineTo(50, 14)', run: (p) => p.lineTo(...P(50, 14)) },
        { code: 'bezierCurveTo(78, 20, 80, 50, 76, 62)', run: (p) => p.bezierCurveTo(...P(78, 20), ...P(80, 50), ...P(76, 62)) },
        { code: 'lineTo(50, 66)', run: (p) => p.lineTo(...P(50, 66)) },
        { code: 'moveTo(46, 62)', run: (p) => p.moveTo(...P(46, 62)) },
        { code: 'lineTo(46, 30)', run: (p) => p.lineTo(...P(46, 30)) },
        { code: 'arcTo(30, 56, 22, 62, 14)', run: (p) => p.arcTo(...P(30, 56), ...P(22, 62), Math.round(14 * s)) },
        { code: 'lineTo(46, 62)', run: (p) => p.lineTo(...P(46, 62)) },
        { code: 'moveTo(80, 18)', run: (p) => p.moveTo(...P(80, 18)) },
        { code: 'arc(80, 18, 8, 0, 2π)', run: (p) => p.arc(...P(80, 18), Math.round(8 * s), 0, 2 * Math.PI) },
        { code: 'rect(12, 90, 76, 3)', run: (p) => p.rect(...P(12, 90), Math.round(76 * s), Math.round(3 * s)) },
      ];
      const shape = svg.append('path').attr('fill', '#4c9be8').attr('fill-opacity', 0.35).attr('stroke', '#e8eef7').attr('stroke-width', 2).attr('stroke-linejoin', 'round');
      const dot = svg.append('circle').attr('r', 4).attr('fill', '#e9c46a');
      const fs = stage.preview ? 9 : 12;
      const cmd = svg.append('text').attr('x', width * split + 10).attr('y', 24).attr('fill', '#e9c46a').attr('font-size', fs + 1).attr('font-family', 'ui-monospace, monospace');
      const out = svg.append('foreignObject').attr('x', width * split + 6).attr('y', 36).attr('width', width * (1 - split) - 12).attr('height', height - 46);
      const pre = out.append('xhtml:div').style('font', `${fs - 1}px ui-monospace, monospace`).style('color', '#9db4d0').style('word-break', 'break-all').style('overflow', 'hidden').style('height', '100%');

      function show(k: number): void {
        const p = d3.path();
        for (const st of steps.slice(0, k)) st.run(p);
        const d = p.toString();
        shape.attr('d', d);
        const last = d.match(/(-?[\d.]+),(-?[\d.]+)(?!.*\d)/);
        dot.attr('display', last ? null : 'none').attr('cx', last ? +last[1]! : 0).attr('cy', last ? +last[2]! : 0);
        cmd.text(k ? `path.${steps[k - 1]!.code}` : 'd3.path()');
        pre.text(`d = "${d}"`);
      }
      show(steps.length);
      if (stage.bar) {
        const range = slider(stage.bar, 'commands run', [0, steps.length, 1], steps.length, show);
        button(stage.bar, 'Step', () => {
          range.value = String((+range.value + 1) % (steps.length + 1));
          range.dispatchEvent(new Event('input'));
        });
      } else {
        stage.every(380, (i) => show(i % (steps.length + 5) > steps.length ? steps.length : i % (steps.length + 5)));
      }
    },
    { height: 420 },
  );

export default mount;
