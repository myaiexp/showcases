// zoom.transform, scaleBy, scaleTo, translateBy and translateTo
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
      const view = svg.append('g');
      const letters = d3.range(60).map((i) => ({ x: 40 + (i % 10) * ((width - 80) / 9), y: 50 + Math.floor(i / 10) * ((height - 100) / 5), i }));
      const color = d3.scaleSequential(d3.interpolateTurbo).domain([0, 60]);
      view.append('g').selectAll('g').data(letters).join('g').attr('transform', (d) => `translate(${d.x},${d.y})`).call((g) => {
        g.append('circle').attr('r', 16).attr('fill', (d) => color(d.i)).attr('fill-opacity', 0.85);
        g.append('text').attr('text-anchor', 'middle').attr('dy', '0.35em').attr('fill', '#111').attr('font-size', 11).attr('font-weight', 700).text((d) => d.i);
      });
      const note = svg.append('text').attr('x', 8).attr('y', height - 8).attr('fill', '#fff').attr('font-family', 'monospace').attr('font-size', 11);
      const zoom = d3.zoom<SVGSVGElement, undefined>().scaleExtent([0.5, 10]).duration(900).interpolate(d3.interpolateZoom)
        .on('zoom', (e) => { view.attr('transform', e.transform.toString()); note.text(`${note.attr('data-op') ?? ''}  k ${e.transform.k.toFixed(2)} · x ${e.transform.x.toFixed(0)} · y ${e.transform.y.toFixed(0)}`); });
      svg.call(zoom);
      const t = (): d3.Transition<SVGSVGElement, undefined, null, undefined> => svg.transition().duration(900);
      const ops: [string, () => void][] = [
        ['scaleBy(2)', () => t().call(zoom.scaleBy, 2)],
        ['scaleBy(0.5)', () => t().call(zoom.scaleBy, 0.5)],
        ['scaleTo(4)', () => t().call(zoom.scaleTo, 4)],
        ['translateBy(-80, -40)', () => t().call(zoom.translateBy, -80, -40)],
        ['translateTo(400, 200)', () => t().call(zoom.translateTo, width * 0.8, height * 0.7)],
        ['transform(identity)', () => t().call(zoom.transform, d3.zoomIdentity)],
      ];
      let k = 0;
      const run = (name: string, f: () => void): void => { note.attr('data-op', name); f(); };
      if (stage.bar) ops.forEach(([name, f]) => button(stage.bar!, name, () => run(name, f)));
      else stage.every(1300, () => { const [name, f] = ops[k++ % ops.length]!; run(name, f); });
    },
    { height: 380 },
  );

export default mount;
