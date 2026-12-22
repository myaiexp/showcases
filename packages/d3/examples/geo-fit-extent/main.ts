// One country fitted into a box by each fit method
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { select } from '../../shared/controls.ts';
import { world } from '../../shared/data.ts';
import { mapColors } from '../../shared/a-geo-data.ts';
import { createStage } from '../../shared/stage.ts';

const methods = ['fitExtent', 'fitSize', 'fitWidth', 'fitHeight'] as const;
type Method = (typeof methods)[number];
const picks = ['Chile', 'Italy', 'Japan', 'Norway', 'Madagascar', 'Egypt', 'New Zealand', 'Vietnam'];

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    async (stage) => {
      const { countries } = await world();
      const { width, height } = stage;
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      stage.root.append(svg.node()!);
      const shape = svg.append('path').attr('fill', mapColors.land).attr('stroke', '#a9d1b8').attr('stroke-width', 1.5).attr('stroke-linejoin', 'round');
      const frame = svg.append('rect').attr('fill', 'none').attr('stroke', mapColors.accent).attr('stroke-dasharray', '5 4');
      const bounds = svg.append('rect').attr('fill', 'none').attr('stroke', '#fff').attr('stroke-opacity', 0.4);
      const label = svg.append('text').attr('x', 8).attr('y', 17).attr('fill', '#e8eef7').attr('font-size', stage.preview ? 10 : 13).attr('font-family', 'ui-monospace, monospace');
      let method: Method = 'fitExtent', name = 'Chile';

      function draw(): void {
        const f = countries.features.find((c) => c.properties.name === name)!;
        const pad = 30, top = 30;
        const box = { x: pad, y: top, w: width - 2 * pad, h: height - top - pad };
        const p = d3.geoMercator();
        let code = '';
        if (method === 'fitExtent') (p.fitExtent([[box.x, box.y], [box.x + box.w, box.y + box.h]], f), (code = `fitExtent([[${box.x}, ${box.y}], [${box.x + box.w}, ${box.y + box.h}]], ${name})`));
        else if (method === 'fitSize') (p.fitSize([box.w, box.h], f).translate(p.translate().map((v, i) => v + (i ? box.y : box.x)) as [number, number]), (code = `fitSize([${box.w}, ${box.h}], ${name})`));
        else if (method === 'fitWidth') (p.fitWidth(box.w, f).translate(p.translate().map((v, i) => v + (i ? box.y : box.x)) as [number, number]), (code = `fitWidth(${box.w}, ${name})`));
        else (p.fitHeight(box.h, f).translate(p.translate().map((v, i) => v + (i ? box.y : box.x)) as [number, number]), (code = `fitHeight(${box.h}, ${name})`));
        const path = d3.geoPath(p);
        const [[x0, y0], [x1, y1]] = path.bounds(f);
        frame.attr('x', box.x).attr('y', box.y).attr('width', box.w).attr('height', box.h);
        bounds.attr('x', x0).attr('y', y0).attr('width', x1 - x0).attr('height', y1 - y0);
        shape.attr('d', path(f));
        label.text(stage.preview ? `${method}(…, ${name})` : `projection.${code}`);
      }
      draw();
      if (stage.bar) {
        select(stage.bar, 'method', methods, method, (v) => ((method = v), draw()));
        select(stage.bar, 'country', picks, name, (v) => ((name = v), draw()));
      } else {
        stage.every(1300, (i) => {
          method = methods[i % 4]!;
          name = picks[Math.floor(i / 2) % picks.length]!;
          draw();
        });
      }
    },
    { height: 440 },
  );

export default mount;
