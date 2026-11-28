// d3.dispatch: named events and callbacks
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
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
      const dispatch = d3.dispatch('start', 'tick', 'end');
      const copy = dispatch.copy();
      const sinks = [
        { id: 'start.a', x: 0.64, y: 0.1 }, { id: 'start.b', x: 0.64, y: 0.28 }, { id: 'tick', x: 0.64, y: 0.46 }, { id: 'end.a', x: 0.64, y: 0.64 }, { id: 'copy: start', x: 0.64, y: 0.82 },
      ];
      const node = svg.append('g').attr('transform', `translate(${width * 0.14},${height / 2})`);
      node.append('circle').attr('r', 26).attr('fill', '#4cc9f0');
      node.append('text').attr('text-anchor', 'middle').attr('dy', '0.35em').attr('fill', '#111').attr('font-weight', 700).text('dispatch');
      const g = svg.selectAll('g.sink').data(sinks).join('g').attr('class', 'sink').attr('transform', (d) => `translate(${d.x * width},${d.y * height})`);
      const links = svg.insert('g', ':first-child').attr('stroke', '#ffffff30').selectAll('path').data(sinks).join('path').attr('fill', 'none')
        .attr('d', (d) => d3.link(d3.curveBumpX)({ source: [width * 0.14 + 26, height / 2], target: [d.x * width - 50, d.y * height] }));
      void links;
      g.append('rect').attr('x', -50).attr('y', -13).attr('width', 100).attr('height', 26).attr('rx', 5).attr('fill', '#ffffff12').attr('stroke', '#ffffff40');
      g.append('text').attr('text-anchor', 'middle').attr('dy', '0.35em').attr('fill', 'currentColor').attr('font-size', stage.preview ? 9 : 11).attr('font-family', 'monospace').text((d) => d.id);
      const flash = (id: string): void => void g.filter((d) => d.id === id).select('rect').attr('fill', '#ffd60a').attr('fill-opacity', 0.9).transition().duration(700).attr('fill', '#ffffff12');
      const log = svg.append('text').attr('x', 10).attr('y', height - 10).attr('fill', '#fff').attr('font-family', 'monospace').attr('font-size', 11);
      dispatch.on('start.a', () => flash('start.a')).on('start.b', () => flash('start.b')).on('tick', function (this: unknown, n: number) { flash('tick'); log.text(`tick(${n}) with this = ${typeof this}`); }).on('end.a', () => flash('end.a'));
      copy.on('start', () => flash('copy: start'));
      let n = 0;
      const calls: [string, () => void][] = [
        ['dispatch.call("start")', () => dispatch.call('start')],
        ['dispatch.call("tick", {}, ++n)', () => dispatch.call('tick', {}, ++n)],
        ['dispatch.apply("tick", obj, [n])', () => dispatch.apply('tick', { id: 1 }, [++n])],
        ['copy.call("start")  // independent', () => copy.call('start')],
        ['dispatch.on("start.b", null); call("start")', () => { dispatch.on('start.b', null); dispatch.call('start'); }],
        ['dispatch.call("end")', () => dispatch.call('end')],
      ];
      let k = 0;
      const next = (): void => { const [t, f] = calls[k++ % calls.length]!; f(); if (!log.text().startsWith('tick')) log.text(t); else log.text(t); if (k % calls.length === 1) dispatch.on('start.b', () => flash('start.b')); };
      next();
      if (stage.bar) button(stage.bar, 'next call', next);
      stage.every(stage.preview ? 900 : 1300, next);
    },
    { height: 320 },
  );

export default mount;
