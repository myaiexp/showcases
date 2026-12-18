// Route plotting: drag a red dashed line, stretches over land turn into a dotted portage, a length label follows
import paper from 'paper';
import { lay } from './labels.ts';
import { RED } from './palette.ts';
import type { Island } from './island.ts';

/** One league in chart units: the scale bar and the length label agree on it. */
export const LEAGUE = 24;
const MAX_ROUTES = 3;

export interface Routes {
  clear(): void;
  count(): number;
}

interface Stretch {
  from: number;
  to: number;
  land: boolean;
}

/** A polyline of points sampled along `path` from offset `a` to `b`. */
function sample(path: paper.Path, a: number, b: number, step = 5): paper.Point[] {
  const n = Math.max(2, Math.ceil((b - a) / step));
  const out: paper.Point[] = [];
  for (let i = 0; i <= n; i++) {
    const p = path.getPointAt(a + ((b - a) * i) / n);
    if (p) out.push(p);
  }
  return out;
}

/** Cuts the route where it crosses the coastline and tags each stretch sea or land. */
function stretches(route: paper.Path, coast: paper.Path): Stretch[] {
  const cuts = route
    .getIntersections(coast)
    .map((hit) => hit.offset)
    .sort((a, b) => a - b);
  const bounds = [0, ...cuts, route.length];
  const out: Stretch[] = [];
  for (let i = 0; i + 1 < bounds.length; i++) {
    const from = bounds[i]!;
    const to = bounds[i + 1]!;
    if (to - from < 0.5) continue;
    const mid = route.getPointAt((from + to) / 2);
    const land = mid ? coast.contains(mid) : false;
    const last = out[out.length - 1];
    if (last && last.land === land) last.to = to;
    else out.push({ from, to, land });
  }
  return out;
}

function stroke(points: paper.Point[], land: boolean): paper.Path {
  const path = new paper.Path({ segments: points, strokeColor: new paper.Color(RED), strokeCap: 'round', strokeJoin: 'round' });
  path.strokeWidth = land ? 3 : 2.4;
  path.dashArray = land ? [0.1, 6] : [9, 5];
  return path;
}

/** Wires a Tool that plots routes into `host`; `island()` gives the current coastline. */
export function createRoutes(host: paper.Group, island: () => Island | null, fonts: () => boolean): Routes {
  const tool = new paper.Tool();
  tool.minDistance = 4;
  const done: paper.Group[] = [];
  let live: paper.Path | null = null;

  const finish = (route: paper.Path, isl: Island): void => {
    route.simplify(2.5);
    const parts = stretches(route, isl.coast);
    const group = new paper.Group({ insert: false });
    let onLand = 0;
    for (const part of parts) {
      if (part.land) onLand += part.to - part.from;
      group.addChild(stroke(sample(route, part.from, part.to), part.land));
    }
    // The label follows the route a little above it, read left to right.
    const total = route.length;
    const leagues = total / LEAGUE;
    const portage = onLand / LEAGUE;
    const full = `${leagues.toFixed(1)} leagues${portage >= 0.2 ? `, ${portage.toFixed(1)} by portage` : ''}`;
    const text = total > full.length * 7.5 ? full : total > 80 ? `${leagues.toFixed(1)} lg.` : '';
    if (text && fonts()) {
      let points = sample(route, 0, total, 6).map((p, i, all) => {
        const next = all[Math.min(i + 1, all.length - 1)]!;
        const back = all[Math.max(i - 1, 0)]!;
        const t = next.subtract(back).normalize();
        return p.add(new paper.Point(t.y, -t.x).multiply(7));
      });
      if (points[0] && points[points.length - 1] && points[points.length - 1]!.x < points[0].x) points = points.reverse();
      lay(group, points, text, { size: 12.5, color: RED, weight: 700, halo: true });
    }
    host.addChild(group);
    route.remove();
    done.push(group);
    while (done.length > MAX_ROUTES) done.shift()?.remove();
  };

  tool.onMouseDown = (event: paper.ToolEvent) => {
    live?.remove();
    live = new paper.Path({ strokeColor: new paper.Color(RED), strokeWidth: 2.4, strokeCap: 'round', strokeJoin: 'round' });
    live.dashArray = [9, 5];
    live.add(event.point);
    host.addChild(live);
  };
  tool.onMouseDrag = (event: paper.ToolEvent) => {
    live?.add(event.point);
  };
  tool.onMouseUp = (event: paper.ToolEvent) => {
    const route = live;
    live = null;
    if (!route) return;
    route.add(event.point);
    const isl = island();
    if (!isl || route.length < 14) {
      route.remove();
      return;
    }
    try {
      finish(route, isl);
    } catch {
      route.remove();
    }
  };

  return {
    clear() {
      live?.remove();
      live = null;
      for (const g of done) g.remove();
      done.length = 0;
    },
    count: () => done.length,
  };
}
