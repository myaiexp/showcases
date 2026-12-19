// The city under the shops: density contours of the residents, a faint street grid and the river
import * as d3 from 'd3';
import { density } from './data.ts';
import { riverAt } from './market.ts';

const SIZE = 256;
let uid = 0;

export interface Ground {
  /** Rescales the layers to a sheet `s` px on a side, inside an area `w` x `h` px whose top-left corner is (`-ox`, `-oy`) in sheet coordinates. */
  resize(s: number, w: number, h: number, ox: number, oy: number): void;
}

/** Draws the layers into `sheet` once (the contours come from `res`, in the unit square) and returns the rescaler. */
export function buildGround(sheet: d3.Selection<SVGGElement, undefined, null, undefined>, res: Float64Array): Ground {
  const points: [number, number][] = [];
  for (let i = 0; i < res.length; i += 2) points.push([(res[i] as number) * SIZE, (res[i + 1] as number) * SIZE]);
  const contours = d3
    .contourDensity<[number, number]>()
    .x((d) => d[0])
    .y((d) => d[1])
    .size([SIZE, SIZE])
    .bandwidth(5)
    .thresholds(14)(points);
  const top = d3.max(contours, (c) => c.value) ?? 1;
  const shade = d3.scaleSequential(density).domain([0, top]);

  // The lowest density band, spread over the whole map area and faded out away from the square, so the city runs on past it.
  const id = `cc-fade-${uid++}`;
  const defs = sheet.append('defs');
  const mask = defs.append('mask').attr('id', id).attr('maskUnits', 'userSpaceOnUse');
  const maskBase = mask.append('rect').attr('fill', '#fff').attr('fill-opacity', 0.4);
  const maskSquare = mask.append('rect').attr('fill', '#fff').attr('filter', `url(#${id}-blur)`);
  const blur = defs.append('filter').attr('id', `${id}-blur`).attr('x', '-50%').attr('y', '-50%').attr('width', '200%').attr('height', '200%');
  const blurNode = blur.append('feGaussianBlur');
  const outside = sheet.append('g').attr('mask', `url(#${id})`);
  const wash = outside
    .append('rect')
    .attr('class', 'wash')
    .attr('fill', shade(contours[0]?.value ?? 0));
  const streets = outside.append('g').attr('class', 'streets');
  const vert = streets.append('g');
  const horiz = streets.append('g');
  const field = sheet.append('g').attr('class', 'density');
  field
    .selectAll('path')
    .data(contours)
    .join('path')
    .attr('d', d3.geoPath())
    .attr('fill', (c) => shade(c.value));
  const river = sheet.append('path').attr('class', 'river');
  const line = d3.line().curve(d3.curveBasis);
  const course = d3.range(0, 1.0001, 0.05).map(riverAt);

  return {
    resize(s, w, h, ox, oy) {
      const cell = s / 12;
      field.attr('transform', `scale(${s / SIZE})`);
      for (const r of [maskBase, wash]) r.attr('x', -ox).attr('y', -oy).attr('width', w).attr('height', h);
      mask.attr('x', -ox).attr('y', -oy).attr('width', w).attr('height', h);
      const soft = Math.max(6, s / 14);
      maskSquare.attr('x', soft).attr('y', soft).attr('width', Math.max(0, s - 2 * soft)).attr('height', Math.max(0, s - 2 * soft));
      blurNode.attr('stdDeviation', soft);
      // Grid lines stay on the square's 12ths and carry on to the area's edges.
      const vs = d3.range(Math.ceil(-ox / cell), Math.floor((w - ox) / cell) + 1);
      const hs = d3.range(Math.ceil(-oy / cell), Math.floor((h - oy) / cell) + 1);
      vert.selectAll('line').data(vs).join('line').attr('x1', (k) => k * cell).attr('x2', (k) => k * cell).attr('y1', -oy).attr('y2', h - oy);
      horiz.selectAll('line').data(hs).join('line').attr('y1', (k) => k * cell).attr('y2', (k) => k * cell).attr('x1', -ox).attr('x2', w - ox);
      river.attr('d', line(course.map(([x, y]) => [x * s, y * s])));
    },
  };
}
