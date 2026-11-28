// chord.padAngle and the sortGroups / sortSubgroups / sortChords comparators
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { districts, palette, sym } from '../../shared/a-chord-data.ts';
import { select, slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

type Order = 'none' | 'ascending' | 'descending';
const cmp = (o: Order): ((a: number, b: number) => number) | null => (o === 'ascending' ? d3.ascending : o === 'descending' ? d3.descending : null);

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [-width / 2, -height / 2, width, height]);
      stage.root.append(svg.node()!);
      const outer = Math.min(width, height) / 2 - (stage.preview ? 8 : 38);
      const inner = outer - 10;
      const arc = d3.arc<d3.ChordGroup>().innerRadius(inner).outerRadius(outer);
      const ribbon = d3.ribbon<d3.Chord, d3.ChordSubgroup>().radius(inner - 2);
      const state = { pad: 0.05, groups: 'none' as Order, subgroups: 'none' as Order, chords: 'none' as Order };
      const caption = svg.append('text').attr('x', -width / 2 + 8).attr('y', stage.preview ? height / 2 - 6 : -height / 2 + 18).attr('fill', '#9db4d0').attr('font-size', stage.preview ? 9 : 12).attr('font-family', 'ui-monospace, monospace');
      const rg = svg.append('g').attr('fill-opacity', 0.7);
      const gg = svg.append('g');

      function draw(): void {
        const layout = d3.chord().padAngle(state.pad).sortGroups(cmp(state.groups)).sortSubgroups(cmp(state.subgroups)).sortChords(cmp(state.chords));
        const chords = layout(sym);
        caption.text(stage.preview ? `${state.groups} / ${state.subgroups} / ${state.chords}` : `pad ${state.pad.toFixed(2)} · groups ${state.groups} · subgroups ${state.subgroups} · chords ${state.chords}`);
        rg.selectAll<SVGPathElement, d3.Chord>('path').data(chords).join('path').attr('fill', (d) => palette[d.source.index]!).attr('stroke', '#0b0f14').attr('stroke-width', 0.4).transition().duration(600).attr('d', (d) => ribbon(d) as unknown as string);
        const gs = gg.selectAll<SVGGElement, d3.ChordGroup>('g').data(chords.groups, (d) => d.index).join((e) => {
          const g = e.append('g');
          g.append('path');
          g.append('text').attr('dy', '0.35em').attr('display', stage.preview ? 'none' : null).attr('fill', 'currentColor').attr('font-size', stage.preview ? 9 : 12);
          return g;
        });
        gs.select('path').attr('fill', (d) => palette[d.index]!).transition().duration(600).attr('d', (d) => arc(d));
        gs.select<SVGTextElement>('text').text((d) => districts[d.index]!).transition().duration(600).attr('transform', (d) => {
          const a = (d.startAngle + d.endAngle) / 2;
          return `rotate(${(a * 180) / Math.PI - 90}) translate(${outer + 6}) ${a > Math.PI ? 'rotate(180)' : ''}`;
        }).attr('text-anchor', (d) => ((d.startAngle + d.endAngle) / 2 > Math.PI ? 'end' : 'start'));
      }
      draw();
      const orders = ['none', 'ascending', 'descending'] as const;
      if (stage.bar) {
        slider(stage.bar, 'padAngle', [0, 0.3, 0.01], state.pad, (v) => ((state.pad = v), draw()));
        select(stage.bar, 'sortGroups', orders, state.groups, (v) => ((state.groups = v), draw()));
        select(stage.bar, 'sortSubgroups', orders, state.subgroups, (v) => ((state.subgroups = v), draw()));
        select(stage.bar, 'sortChords', orders, state.chords, (v) => ((state.chords = v), draw()));
      } else {
        stage.every(1800, (i) => {
          state.pad = [0.05, 0.15, 0.03][i % 3]!;
          state.groups = orders[i % 3]!;
          state.subgroups = orders[(i + 1) % 3]!;
          state.chords = orders[(i + 2) % 3]!;
          draw();
        });
      }
    },
    { height: 520 },
  );

export default mount;
