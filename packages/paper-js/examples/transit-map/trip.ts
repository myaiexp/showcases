// A journey on the map: the rest fades under a veil, the route's lines stay lit, a train runs it
import paper from 'paper';
import type { Route } from './route.ts';
import type { Scene } from './scene.ts';
import { INK } from './names.ts';

export interface Trip {
  show(scene: Scene, route: Route, instant: boolean): void;
  clear(instant: boolean): void;
  step(dt: number): void;
  readonly running: boolean;
}

export interface TripParts {
  /** A ground-coloured rectangle over the map, below the lit lines; its opacity is the fade. */
  veil: paper.Path.Rectangle;
  lit: paper.Group;
  over: paper.Group;
}

const VEIL = 0.86;
const SAMPLE = 3;

export function createTrip({ veil, lit, over }: TripParts): Trip {
  let fade: paper.Tween | null = null;
  let live = 0;
  let route: Route | null = null;
  let path: paper.Path | null = null;
  let train: paper.Shape | null = null;
  let dot: paper.Shape | null = null;
  let colors: string[] = [];
  let changeAt: number[] = [];
  let passed = 0;
  let dist = 0;
  let wait = 0;
  let speed = 200;
  let arrived = false;
  let dotColor = '';

  const fadeTo = (opacity: number, instant: boolean, then?: () => void): void => {
    fade?.stop();
    fade = null;
    if (instant) {
      veil.opacity = opacity;
      then?.();
      return;
    }
    fade = veil.tween({ opacity }, { duration: 450, easing: 'easeInOutQuad' });
    if (then) fade.then(then);
  };
  const wipe = (keepLit = false): void => {
    if (!keepLit) lit.removeChildren();
    over.removeChildren();
    path = train = dot = null;
    route = null;
  };

  return {
    get running() {
      return route !== null && !arrived;
    },
    show(scene, r, instant) {
      wipe();
      live++;
      route = r;
      const used = new Set(r.legs.map((l) => l.line));
      // Lit copies of the used lines and of every station on them, above the veil.
      for (const id of used) lit.addChild(scene.lineGroups[id]!.clone({ insert: false }));
      for (const st of scene.city.stations) {
        if (st.lines.some((l) => used.has(l))) lit.addChild(scene.stationGroups[st.id]!.clone({ insert: false }));
      }
      fadeTo(VEIL, instant);

      // One joined path along the route, sampled from each line's centre path.
      path = new paper.Path({ strokeColor: new paper.Color('#ffffff'), strokeWidth: 2.4, strokeCap: 'round', strokeJoin: 'round', opacity: 0.95 });
      changeAt = [];
      colors = [];
      for (const leg of r.legs) {
        const centre = scene.centres[leg.line]!;
        const o1 = scene.offsets[leg.line]!.get(leg.from)!;
        const o2 = scene.offsets[leg.line]!.get(leg.to)!;
        const n = Math.max(1, Math.ceil(Math.abs(o2 - o1) / SAMPLE));
        for (let i = 0; i <= n; i++) {
          const p = centre.getPointAt(o1 + ((o2 - o1) * i) / n);
          if (!path.lastSegment || path.lastSegment.point.getDistance(p) > 0.1) path.add(p);
        }
        colors.push(scene.city.lines[leg.line]!.color);
        changeAt.push(path.length);
      }
      changeAt.pop();
      over.addChild(path);
      train = new paper.Shape.Rectangle({
        size: [22, 12],
        radius: 6,
        fillColor: new paper.Color(INK),
        strokeColor: new paper.Color('#ffffff'),
        strokeWidth: 2.5,
      });
      dotColor = colors[0]!;
      dot = new paper.Shape.Circle({ radius: 3, fillColor: new paper.Color(dotColor) });
      over.addChildren([train, dot]);
      dist = 0;
      passed = 0;
      arrived = false;
      wait = instant ? 0.2 : 0.7;
      speed = Math.max(190, path.length / 7);
      this.step(0);
    },
    clear(instant) {
      const mine = ++live;
      wipe(!instant);
      fadeTo(0, instant, () => {
        if (mine === live) lit.removeChildren();
      });
      if (instant) lit.removeChildren();
    },
    step(dt) {
      if (!route || !path || !train || !dot || arrived) return;
      if (wait > 0) wait -= dt;
      else {
        dist += speed * dt;
        const stop = changeAt[passed];
        if (stop !== undefined && dist >= stop) {
          dist = stop;
          passed++;
          wait = 0.8;
        }
        if (dist >= path.length) {
          dist = path.length;
          arrived = true;
        }
      }
      const at = path.getPointAt(dist) ?? path.lastSegment!.point;
      train.rotation = path.getTangentAt(dist)?.angle ?? 0;
      train.position = at;
      dot.position = at;
      const color = colors[Math.min(passed, colors.length - 1)]!;
      if (color !== dotColor) {
        dotColor = color;
        dot.fillColor = new paper.Color(color);
      }
    },
  };
}
