// Events keyed by Date: a Map splits one day into many keys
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
      const rnd = d3.randomLcg(8);
      const events = d3.range(stage.preview ? 40 : 70).map((i) => ({ i, day: new Date(Date.UTC(2025, 0, 1 + Math.floor(rnd() * 6))), size: 1 + Math.floor(rnd() * 5) }));
      // Every event carries its own Date object, equal in value but never identical.
      const plain = new Map<Date, number>();
      for (const e of events) plain.set(e.day, (plain.get(e.day) ?? 0) + e.size);
      const interned = d3.rollup(events, (v) => d3.sum(v, (d) => d.size), (d) => d.day) as d3.InternMap<Date, number>;

      const fs = stage.preview ? 10 : 13;
      const panels = [
        { title: 'new Map()', keys: [...plain.keys()].sort(d3.ascending), get: (k: Date) => plain.get(k)!, color: '#e76f51' },
        { title: 'InternMap / rollup', keys: [...interned.keys()].sort(d3.ascending), get: (k: Date) => interned.get(k)!, color: '#4cc9a0' },
      ];
      const colW = width / 2;
      const fmt = d3.utcFormat('%b %-d');
      panels.forEach((p, pi) => {
        const g = svg.append('g').attr('transform', `translate(${pi * colW},0)`);
        g.append('text').attr('x', 10).attr('y', 18).attr('fill', p.color).attr('font-size', fs + 1).attr('font-weight', 600).attr('font-family', 'ui-monospace, monospace').text(p.title);
        g.append('text').attr('x', 10).attr('y', 34).attr('fill', '#9db4d0').attr('font-size', fs - 1).attr('font-family', 'ui-monospace, monospace').text(`${p.keys.length} keys`);
        const rows = p.keys.length;
        const rh = Math.min(14, (height - 48) / rows);
        const x = d3.scaleLinear([0, d3.max(p.keys, p.get)!], [0, colW - 70]);
        const row = g.selectAll('g.r').data(p.keys).join('g').attr('class', 'r').attr('transform', (_, i) => `translate(8,${42 + i * rh})`);
        row.append('rect').attr('height', Math.max(1, rh - 2)).attr('fill', p.color).attr('fill-opacity', 0.75).attr('width', 0).transition().duration(900).attr('width', (k) => x(p.get(k)));
        row.append('text').attr('x', (k) => Math.max(4, x(p.get(k)) + 4)).attr('y', rh * 0.75).attr('fill', 'currentColor').attr('font-size', Math.min(9, rh)).attr('display', stage.preview && rows > 10 ? 'none' : null).text((k) => `${fmt(k)} ${p.get(k)}`);
      });
    },
    { height: 440 },
  );

export default mount;
