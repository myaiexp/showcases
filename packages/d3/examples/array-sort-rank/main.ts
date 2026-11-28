// Bars reordered by d3.sort, d3.rank, d3.permute and d3.shuffler
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { select } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const modes = ['sort(ascending)', 'sort(descending)', 'sort by key: distance from 50', 'rank', 'permute(labels, order)', 'shuffler(seeded)', 'reverse'] as const;
type Mode = (typeof modes)[number];

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      stage.root.append(svg.node()!);
      const items = [{ k: 'A', v: 62 }, { k: 'B', v: 18 }, { k: 'C', v: 91 }, { k: 'D', v: 47 }, { k: 'E', v: 5 }, { k: 'F', v: 77 }, { k: 'G', v: 33 }, { k: 'H', v: 54 }, { k: 'I', v: 85 }, { k: 'J', v: 26 }];
      const x = d3.scaleBand(items.map((d) => d.k), [10, width - 10]).padding(0.15);
      const y = d3.scaleLinear([0, 100], [height - 30, 30]);
      const color = d3.scaleSequential(d3.interpolateTurbo).domain([0, 100]);
      const label = svg.append('text').attr('x', 10).attr('y', 17).attr('fill', '#e8eef7').attr('font-size', stage.preview ? 10 : 13).attr('font-family', 'ui-monospace, monospace');
      const g = svg.selectAll<SVGGElement, (typeof items)[number]>('g').data(items, (d) => d.k).join('g').attr('transform', (d) => `translate(${x(d.k)},0)`);
      g.append('rect').attr('y', (d) => y(d.v)).attr('width', x.bandwidth()).attr('height', (d) => y(0) - y(d.v)).attr('fill', (d) => color(d.v)).attr('rx', 3);
      const top = g.append('text').attr('x', x.bandwidth() / 2).attr('text-anchor', 'middle').attr('y', (d) => y(d.v) - 5).attr('fill', 'currentColor').attr('font-size', stage.preview ? 9 : 12);
      g.append('text').attr('x', x.bandwidth() / 2).attr('text-anchor', 'middle').attr('y', height - 12).attr('fill', 'currentColor').attr('font-size', 11).text((d) => d.k);
      top.text((d) => d.v);

      function show(mode: Mode): void {
        let order = items.map((d) => d.k);
        let tops = (d: (typeof items)[number]): string => String(d.v);
        if (mode === 'sort(ascending)') order = d3.sort(items, (a, b) => d3.ascending(a.v, b.v)).map((d) => d.k);
        else if (mode === 'sort(descending)') order = d3.sort(items, (a, b) => d3.descending(a.v, b.v)).map((d) => d.k);
        else if (mode === 'sort by key: distance from 50') order = d3.sort(items, (d) => Math.abs(d.v - 50)).map((d) => d.k);
        else if (mode === 'rank') {
          const ranks = d3.rank(items, (d: (typeof items)[number]) => d.v);
          tops = (d) => `#${ranks[items.indexOf(d)]! + 1}`;
        } else if (mode === 'permute(labels, order)') {
          const idx = d3.sort(d3.range(items.length), (i) => items[i]!.v);
          order = d3.permute(items.map((d) => d.k), idx);
        } else if (mode === 'shuffler(seeded)') order = d3.shuffler(d3.randomLcg(Math.floor(Math.random() * 1000) + 1))(items.map((d) => d.k));
        else if (mode === 'reverse') order = d3.reverse(items.map((d) => d.k));
        x.domain(order);
        label.text(`d3.${mode}`);
        top.text(tops);
        g.transition().duration(700).attr('transform', (d) => `translate(${x(d.k)},0)`);
      }
      show('sort(ascending)');
      if (stage.bar) select(stage.bar, 'operation', modes, modes[0], show);
      else stage.every(1500, (i) => show(modes[(i + 1) % modes.length]!));
    },
    { height: 360 },
  );

export default mount;
