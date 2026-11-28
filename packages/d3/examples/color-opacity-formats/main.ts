// Discs whose opacity is set with color.copy, printed in each format
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      stage.root.append(svg.node()!);
      const side = stage.preview ? 76 : 160;
      const r = side * 0.42;
      const base = ['#ff0000', '#00ff00', '#0000ff'].map((c) => d3.rgb(c));
      const cx = side * 0.8, cy = height / 2;
      const centres: [number, number][] = [[cx - r * 0.5, cy + r * 0.35], [cx + r * 0.5, cy + r * 0.35], [cx, cy - r * 0.45]];
      const discs = svg.append('g').selectAll('circle').data(base).join('circle').attr('r', r).attr('cx', (_, i) => centres[i]![0]).attr('cy', (_, i) => centres[i]![1]);
      const fs = stage.preview ? 8.5 : 13;
      const lines = svg.append('g').attr('font-family', 'ui-monospace, monospace').attr('font-size', fs).attr('fill', '#c9d3e0').attr('transform', `translate(${side * 1.55},${height / 2 - 4 * fs})`);
      const rows = ['formatHex', 'formatHex8', 'formatRgb', 'formatHsl', 'toString'] as const;
      const t = lines.selectAll('text').data(rows).join('text').attr('y', (_, i) => i * fs * 1.9);
      const head = svg.append('text').attr('x', 10).attr('y', 18).attr('fill', '#e9c46a').attr('font-size', fs + 1);

      stage.own(
        d3.timer((ms) => {
          const o = Math.round((0.15 + 0.85 * (0.5 + 0.5 * Math.sin(ms / 900))) * 100) / 100;
          const colors = base.map((c) => c.copy({ opacity: o }));
          discs.attr('fill', (_, i) => colors[i]!.formatRgb()).style('mix-blend-mode', 'screen');
          const c = colors[0]!;
          head.text(`color.copy({opacity: ${o.toFixed(2)}})`);
          t.text((k) => `${k.replace('format', '')}: ${c[k]()}`);
        }),
      );
    },
    { height: 300 },
  );

export default mount;
