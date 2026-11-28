// Pie: sort, sortValues and value
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

interface Item { name: string; amount: number }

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
      const names = ['Rent', 'Food', 'Travel', 'Books', 'Savings', 'Fun'];
      const random = d3.randomUniform.source(d3.randomLcg(15))(8, 40);
      const color = d3.scaleOrdinal(names, d3.schemeSet2);
      const r = Math.min(width / 6.5, height / 2 - 28);
      const pies = [
        { title: 'sort(null)', pie: d3.pie<Item>().value((d) => d.amount).sort(null) },
        { title: 'sortValues', pie: d3.pie<Item>().value((d) => d.amount).sortValues(d3.descending) },
        { title: 'sort(name)', pie: d3.pie<Item>().value((d) => d.amount).sort((a, b) => d3.ascending(a.name, b.name)) },
      ];
      const arc = d3.arc<d3.PieArcDatum<Item>>().innerRadius(r * 0.45).outerRadius(r).padAngle(0.02).cornerRadius(3);
      const gs = svg.selectAll('g.pie').data(pies).join('g').attr('class', 'pie').attr('transform', (_, i) => `translate(${((i + 0.5) * width) / 3},${height / 2 + 8})`);
      gs.append('text').attr('y', -r - 10).attr('text-anchor', 'middle').attr('fill', '#9aa3b2').attr('font-size', stage.preview ? 8 : 11).text((d) => d.title);
      let items: Item[] = names.map((name) => ({ name, amount: random() }));
      function draw(): void {
        items = names.map((name) => ({ name, amount: random() }));
        gs.each(function (p) {
          const slices = p.pie(items);
          const sel = d3.select(this).selectAll<SVGGElement, d3.PieArcDatum<Item>>('g.slice').data(slices, (d) => d.data.name).join((enter) => {
            const e = enter.append('g').attr('class', 'slice');
            e.append('path').attr('fill', (d) => color(d.data.name));
            e.append('text').attr('text-anchor', 'middle').attr('dy', '0.35em').attr('fill', '#111').attr('font-size', stage.preview ? 7 : 10).text((d) => d.data.name);
            return e;
          });
          sel.select('path').transition().duration(800).attrTween('d', function (d) {
            const last = (this as SVGPathElement & { _c?: d3.PieArcDatum<Item> })._c ?? { ...d, startAngle: d.startAngle, endAngle: d.startAngle };
            const i = d3.interpolate(last, d);
            (this as SVGPathElement & { _c?: d3.PieArcDatum<Item> })._c = d;
            return (t) => arc(i(t)) ?? '';
          });
          sel.select('text').transition().duration(800).attr('transform', (d) => `translate(${arc.centroid(d)})`);
        });
      }
      draw();
      if (stage.bar) button(stage.bar, 'new amounts', draw);
      stage.every(2200, draw);
    },
    { height: 280 },
  );

export default mount;
