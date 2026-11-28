// d3.union / intersection / difference over two letter sets
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { select } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const ops = ['union', 'intersection', 'difference', 'superset', 'subset', 'disjoint'] as const;
type Op = (typeof ops)[number];

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      stage.root.append(svg.node()!);
      const A = new Set('abcdefgh'), B = new Set('fghijklm');
      const r = Math.min(width * 0.26, height * 0.36);
      const ax = width / 2 - r * 0.55, bx = width / 2 + r * 0.55, cy = height / 2 + 6;
      svg.append('circle').attr('cx', ax).attr('cy', cy).attr('r', r).attr('fill', '#4c9be8').attr('fill-opacity', 0.14).attr('stroke', '#4c9be8');
      svg.append('circle').attr('cx', bx).attr('cy', cy).attr('r', r).attr('fill', '#e9c46a').attr('fill-opacity', 0.14).attr('stroke', '#e9c46a');
      // Letters laid on a grid: a-e only in A (left), f-h in both (middle), i-m only in B (right).
      const pos = new Map<string, [number, number]>();
      const place = (letters: string[], cx: number, cols: number): void => letters.forEach((c, i) => pos.set(c, [cx + ((i % cols) - (cols - 1) / 2) * r * 0.3, cy + (Math.floor(i / cols) - 1) * r * 0.3]));
      place([...'abcde'], ax - r * 0.4, 2);
      place([...'fgh'], width / 2, 1);
      place([...'ijklm'], bx + r * 0.4, 2);
      const letters = svg.append('g').attr('text-anchor', 'middle').attr('font-size', stage.preview ? 11 : 15).attr('font-family', 'ui-monospace, monospace').selectAll('text').data([...pos]).join('text').attr('x', (d) => d[1][0]).attr('y', (d) => d[1][1] + 5).text((d) => d[0]);
      const label = svg.append('text').attr('x', 8).attr('y', 17).attr('fill', '#e9c46a').attr('font-size', stage.preview ? 11 : 14).attr('font-family', 'ui-monospace, monospace');
      const note = svg.append('text').attr('x', 8).attr('y', height - 10).attr('fill', '#9db4d0').attr('font-size', stage.preview ? 10 : 12).attr('font-family', 'ui-monospace, monospace');
      svg.append('text').attr('x', ax - r * 0.8).attr('y', cy - r - 6).attr('fill', '#4c9be8').attr('font-size', 11).text('A');
      svg.append('text').attr('x', bx + r * 0.7).attr('y', cy - r - 6).attr('fill', '#e9c46a').attr('font-size', 11).text('B');

      function show(op: Op): void {
        let hit = new Set<string>();
        let text = '';
        if (op === 'union') hit = d3.union(A, B);
        else if (op === 'intersection') hit = d3.intersection(A, B);
        else if (op === 'difference') hit = d3.difference(A, B);
        else if (op === 'superset') text = `superset(A, {f, g}) = ${d3.superset(A, new Set('fg'))}`;
        else if (op === 'subset') text = `subset({f, g}, B) = ${d3.subset(new Set('fg'), B)}`;
        else text = `disjoint(A, B) = ${d3.disjoint(A, B)}`;
        const showHit = hit.size > 0;
        letters.attr('fill', (d) => (showHit ? (hit.has(d[0]) ? '#fff' : '#566a85') : '#e8eef7')).attr('font-weight', (d) => (hit.has(d[0]) ? 700 : 400));
        label.text(`d3.${op}(A, B)`);
        note.text(showHit ? `{${[...hit].sort().join(', ')}}` : text);
      }
      show('union');
      if (stage.bar) select(stage.bar, 'operation', ops, 'union', show);
      else stage.every(1300, (i) => show(ops[(i + 1) % ops.length]!));
    },
    { height: 360 },
  );

export default mount;
