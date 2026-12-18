// The transit map controller: layout from the canvas, city generation, taps, routes and the readout
import paper from 'paper';
import { generateCity, type City } from './city.ts';
import type { Frame } from './draw.ts';
import { legendSize } from './legend.ts';
import { GROUND, INK } from './names.ts';
import { findRoute, type Route } from './route.ts';
import { buildScene, type Scene } from './scene.ts';
import { createTrip, type Trip } from './trip.ts';

export interface Status {
  text: string;
  /** Line colours of the route's legs, for the readout's dots. */
  colors: string[];
  /** Whether there is anything for "Clear route" to clear. */
  active: boolean;
}

export interface Transit {
  layout(size: { width: number; height: number }, inset: number): void;
  newCity(): void;
  /** Lays out again at the last size, for when the bar's height changed. */
  relayout(inset: number): void;
  pick(id: number): void;
  clear(): void;
  hover(id: number | null): void;
  stationAt(p: paper.Point, radius: number): number | null;
  /** Two stations with a route of at least `minStops`, for the card's scripted journeys. */
  randomPair(minStops: number): [number, number] | null;
  step(dt: number): void;
  readonly trip: Trip;
}

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));
const IDLE = 'Tap a station to start a journey';

export function createTransit(scope: paper.PaperScope, opts: { seed: number; onStatus(s: Status): void }): Transit {
  const view = scope.view;
  const layer = (): paper.Group => new paper.Group();
  const ground = layer();
  ground.buffered = true;
  const map = layer();
  const veil = new paper.Path.Rectangle({ rectangle: view.bounds, fillColor: new paper.Color(GROUND), opacity: 0 });
  const lit = layer();
  const top = layer();
  const over = layer();
  const marks = layer();
  const hovered = layer();
  const trip = createTrip({ veil, lit, over });

  let seed = opts.seed;
  let city: City | null = null;
  let scene: Scene | null = null;
  let origin: number | null = null;
  let dest: number | null = null;
  let route: Route | null = null;
  let compact = false;
  let hoverId: number | null = null;
  const last = { w: 0, h: 0, inset: 0 };

  const name = (id: number): string => city!.stations[id]!.name;
  const status = (text: string, colors: string[] = []): void => opts.onStatus({ text, colors, active: origin !== null });

  function drawMarks(): void {
    marks.removeChildren();
    if (!scene) return;
    for (const [id, tag] of [[origin, 'A'], [dest, 'B']] as const) {
      if (id === null) continue;
      const at = scene.pos[id]!;
      const ring = new paper.Shape.Circle({ center: at, radius: 14, strokeColor: new paper.Color(INK), strokeWidth: 3 });
      const flag = new paper.Shape.Circle({ center: at.add(new paper.Point(12, -14)), radius: 8, fillColor: new paper.Color(INK) });
      const text = new paper.PointText({ content: tag, fontFamily: 'Inter', fontWeight: '800', fontSize: 10, fillColor: new paper.Color('#ffffff'), justification: 'center' });
      text.position = flag.position;
      marks.addChildren([ring, flag, text]);
    }
  }

  function show(instant: boolean): void {
    drawMarks();
    if (!scene || origin === null) {
      trip.clear(instant);
      status(IDLE);
    } else if (dest === null) {
      trip.clear(instant);
      status(`${name(origin)} \u2192 tap a destination`);
    } else if (!route) {
      trip.clear(instant);
      status(`${name(origin)} \u2192 ${name(dest)} \u00b7 no route`);
    } else {
      trip.show(scene, route, instant);
      const n = route.stops;
      const c = route.changes;
      const colors = route.legs.map((l) => city!.lines[l.line]!.color);
      status(`${name(origin)} \u2192 ${name(dest)} \u00b7 ${n} stop${n === 1 ? '' : 's'} \u00b7 ${c === 0 ? 'direct' : `${c} change${c === 1 ? '' : 's'}`}`, colors);
    }
  }

  function select(a: number | null, b: number | null): void {
    origin = a;
    dest = b;
    route = a !== null && b !== null && city ? findRoute(city, a, b) : null;
    show(false);
  }

  function rebuild(w: number, h: number, inset: number): void {
    Object.assign(last, { w, h, inset });
    const b = view.bounds;
    const area = new paper.Rectangle(b.x, b.y, w, h - inset);
    compact = h < 400 || w < 400;
    const mx = compact ? 28 : 36;
    const my = compact ? 26 : 34;
    const cols = clamp(Math.floor((area.width - 2 * mx) / 52) + 1, 7, 26);
    const rows = clamp(Math.floor((area.height - 2 * my) / 52) + 1, 6, 14);
    const cell = Math.min((area.width - 2 * mx) / (cols - 1), (area.height - 2 * my) / (rows - 1));
    const frame: Frame = { ox: area.x + (area.width - cell * (cols - 1)) / 2, oy: area.y + (area.height - cell * (rows - 1)) / 2, cell };

    if (!city) {
      // The city is drawn once for the first size; later resizes only re-lay it out.
      const lg = legendSize(compact);
      const box = new paper.Rectangle(area.x + 8, area.bottom - 8 - lg.h, lg.w, lg.h);
      let bc = 0;
      while (bc < cols && frame.ox + bc * cell < box.right + 16) bc++;
      let br = 0;
      while (br < rows && frame.oy + (rows - 1 - br) * cell > box.top - 16) br++;
      city = generateCity({ seed, cols, rows, lines: cols < 16 ? 5 : 6, blocked: (x, y) => x < bc && y >= rows - br });
      origin = dest = null;
      route = null;
    }
    const gc = city.cols;
    const gr = city.rows;
    const cellFit = Math.max(14, Math.min((area.width - 2 * mx) / (gc - 1), (area.height - 2 * my) / (gr - 1)));
    const frame2: Frame = { ox: area.x + (area.width - cellFit * (gc - 1)) / 2, oy: area.y + (area.height - cellFit * (gr - 1)) / 2, cell: cellFit };
    const lg = legendSize(compact);
    // The legend takes the corner with the fewest line nodes near it.
    const spots = [
      new paper.Point(area.x + 8, area.bottom - 8 - lg.h),
      new paper.Point(area.right - 8 - lg.w, area.bottom - 8 - lg.h),
      new paper.Point(area.x + 8, area.y + 8),
      new paper.Point(area.right - 8 - lg.w, area.y + 8),
    ].map((pt) => new paper.Rectangle(pt.x, pt.y, lg.w, lg.h));
    const crowd = (r: paper.Rectangle): number =>
      20 * city!.stations.filter((s) => r.expand(16).contains(new paper.Point(frame2.ox + s.node.x * cellFit, frame2.oy + s.node.y * cellFit))).length +
      city!.lines.reduce((n, l) => n + l.nodes.filter((nd) => r.expand(16).contains(new paper.Point(frame2.ox + nd.x * cellFit, frame2.oy + nd.y * cellFit))).length, 0);
    const legend = spots.reduce((best, r) => (crowd(r) < crowd(best) ? r : best));
    hovered.removeChildren();
    hoverId = null;
    veil.bounds = new paper.Rectangle(b.x, b.y, w, h);
    for (const g of [ground, map, top]) g.removeChildren();
    scene = buildScene({ ground, map, top }, city, frame2, area, legend, compact);
    show(true);
  }

  return {
    trip,
    layout(size, inset) {
      rebuild(size.width, size.height, inset);
    },
    relayout(inset) {
      if (last.w > 0) rebuild(last.w, last.h, inset);
    },
    newCity() {
      seed = Math.floor(Math.random() * 1e6);
      city = null;
      origin = dest = null;
      route = null;
      rebuild(last.w, last.h, last.inset);
    },
    pick(id) {
      if (!city) return;
      if (origin === null || dest !== null) select(id, null);
      else if (id !== origin) select(origin, id);
    },
    clear() {
      select(null, null);
    },
    hover(id) {
      if (id === hoverId) return;
      hoverId = id;
      hovered.removeChildren();
      if (id === null || !scene) return;
      const at = scene.pos[id]!;
      hovered.addChild(new paper.Shape.Circle({ center: at, radius: 12, strokeColor: new paper.Color(INK), strokeWidth: 2, opacity: 0.55 }));
      const text = new paper.PointText({ content: name(id), fontFamily: 'Inter', fontWeight: '600', fontSize: 12, fillColor: new paper.Color('#ffffff'), justification: 'center' });
      const w = text.bounds.width + 14;
      const x = clamp(at.x, view.bounds.left + w / 2 + 4, view.bounds.right - w / 2 - 4);
      const pill = new paper.Path.Rectangle({ center: new paper.Point(x, at.y - 28), size: [w, 22], radius: 6, fillColor: new paper.Color(INK) });
      text.position = pill.position;
      hovered.addChildren([pill, text]);
    },
    stationAt(p, radius) {
      if (!scene) return null;
      let best: number | null = null;
      let d = radius;
      for (const st of scene.city.stations) {
        const dd = scene.pos[st.id]!.getDistance(p);
        if (dd <= d) {
          d = dd;
          best = st.id;
        }
      }
      return best;
    },
    randomPair(minStops) {
      if (!city) return null;
      const n = city.stations.length;
      for (let i = 0; i < 40; i++) {
        const a = Math.floor(Math.random() * n);
        const b = Math.floor(Math.random() * n);
        const r = a === b ? null : findRoute(city, a, b);
        if (r && r.stops >= minStops) return [a, b];
      }
      return null;
    },
    step(dt) {
      trip.step(dt);
    },
  };
}
