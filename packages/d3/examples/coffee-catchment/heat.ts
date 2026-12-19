// The heat map: the score your shop would get at every spot of a 40 x 40 grid, found in chunks, with the best spot marked
import * as d3 from 'd3';
import type { Stage } from '../../shared/stage.ts';
import { GRID, heat, YOU } from './data.ts';
import type { Game } from './game.ts';
import { bestCell, otherDistances2, scoreGrid } from './market.ts';

const CHUNK = 500;

export interface Heat {
  setOn(on: boolean): void;
  /** Starts a fresh computation if the map is on (call when the other shops changed). */
  refresh(): void;
  resize(s: number): void;
  onBest(fn: (best: { count: number } | null) => void): void;
}

/** `layer` holds the contours and `mark` the best-spot marker, both inside the sheet. */
export function createHeat(
  stage: Stage,
  game: Game,
  layer: d3.Selection<SVGGElement, undefined, null, undefined>,
  mark: d3.Selection<SVGGElement, undefined, null, undefined>,
): Heat {
  const contours = d3.contours().size([GRID, GRID]).thresholds(9);
  mark.append('circle').attr('class', 'best-ring');
  mark.append('circle').attr('class', 'best-dot');
  let on = false;
  let size = 1;
  let job = 0;
  let report: (best: { count: number } | null) => void = () => {};
  let at: [number, number] = [0.5, 0.5];

  const place = (): void => {
    mark.attr('transform', `translate(${at[0] * size},${at[1] * size})`);
  };

  const paint = (values: Float64Array): void => {
    const best = bestCell(values, GRID);
    const top = d3.max(values) ?? 1;
    const shade = d3.scaleSequential(heat).domain([0, Math.max(1, top)]);
    layer
      .selectAll<SVGPathElement, d3.ContourMultiPolygon>('path')
      .data(contours(Array.from(values)))
      .join('path')
      .attr('d', d3.geoPath())
      .attr('fill', (c) => shade(c.value));
    at = best.at;
    place();
    mark.style('display', '');
    report({ count: best.score });
  };

  const run = (): void => {
    const mine = ++job;
    const d2 = otherDistances2(game.res, game.shops, YOU);
    const values = new Float64Array(GRID * GRID);
    const step = (from: number): void => {
      if (mine !== job || !stage.alive) return;
      const to = Math.min(d2.length, from + CHUNK);
      scoreGrid(game.res, d2, GRID, values, from, to);
      if (to < d2.length) stage.after(0, () => step(to));
      else paint(values);
    };
    step(0);
  };

  return {
    setOn(next) {
      on = next;
      job++;
      layer.style('display', on ? '' : 'none');
      mark.style('display', 'none');
      if (!on) report(null);
      else run();
    },
    refresh() {
      if (on) run();
    },
    resize(s) {
      size = s;
      layer.attr('transform', `scale(${s / GRID})`);
      mark.select('.best-ring').attr('r', Math.max(10, s / 40));
      mark.select('.best-dot').attr('r', 3);
      place();
    },
    onBest(fn) {
      report = fn;
    },
  };
}
