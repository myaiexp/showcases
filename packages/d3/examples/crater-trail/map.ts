// The contour map: zoom and pan, waypoints to tap and drag, the route, the walker
import * as d3 from 'd3';
import { contoursOf, INDEX, labelSpots, palette } from './relief.ts';
import { MAX_WAYPOINTS, type Route } from './route.ts';
import { CELL, profileAt, type HeightGrid, type Pt } from './terrain.ts';

export interface MapView {
  node: SVGSVGElement;
  /** Fit the viewport to the grid (cover) and keep the current zoom and centre. */
  resize(w: number, h: number): void;
  /** The (constrained) transform that centres grid point (gx, gy) at zoom k. */
  focus(k: number, gx: number, gy: number): d3.ZoomTransform;
  /** Programmatic zoom with a transition; `done` runs when it ends. */
  zoomTo(t: d3.ZoomTransform, ms: number, done?: () => void): void;
  /** Draws only the first `f` (0..1) of the route; null draws all of it. */
  setDraw(f: number | null): void;
}

interface Wp {
  i: number;
  p: Pt;
}

const TAP_MOVE = 6;
const SCALE_STEPS = [10, 20, 50, 100, 200, 500];

export function createMap(parent: HTMLElement, v: HeightGrid, route: Route, interactive: boolean): MapView {
  const contours = contoursOf(v);
  const color = palette(v);
  const spots = labelSpots(contours, v.width, v.height);
  const svg = d3.create('svg').attr('class', 'ct-map').attr('role', 'img').attr('aria-label', 'Contour map of Maunga Whau with the planned route');
  parent.append(svg.node() as SVGSVGElement);
  const terrain = svg.append('g').attr('class', 'terrain');
  const base = terrain.append('rect').attr('class', 'base').attr('fill', color(contours[0]?.value ?? 0));
  const fills = terrain.append('g').selectAll('path').data(contours).join('path').attr('class', 'fill').attr('fill', (c) => color(c.value));
  const index = terrain.append('g').selectAll('path').data(contours.filter((c) => c.value % INDEX === 0)).join('path').attr('class', 'idx');

  const over = svg.append('g').attr('class', 'over');
  const labels = over.append('g').attr('class', 'labels').selectAll('text').data(spots).join('text').attr('class', 'label').text((s) => `${s.level} m`);
  const halo = over.append('path').attr('class', 'route-halo');
  const hi = over.append('path').attr('class', 'route-hi');
  const line = over.append('path').attr('class', 'route');
  const wps = over.append('g').attr('class', 'wps');
  const walker = over.append('g').attr('class', 'walker').attr('display', 'none');
  walker.append('circle').attr('class', 'walker-ring').attr('r', 11);
  walker.append('circle').attr('class', 'walker-dot').attr('r', 5);
  const scale = over.append('g').attr('class', 'scale');
  scale.append('path').attr('class', 'scale-line');
  const scaleText = scale.append('text').attr('class', 'scale-text').attr('text-anchor', 'middle');

  let vw = 560;
  let vh = 320;
  let k0 = 6;
  let tr = d3.zoomIdentity;
  let started = false;
  const zoom = d3.zoom<SVGSVGElement, undefined>().scaleExtent([1, 6]).clickDistance(4);
  const extent = (): [[number, number], [number, number]] => [[0, 0], [vw, vh]];
  const bounds = (): [[number, number], [number, number]] => [[0, 0], [v.width * k0, v.height * k0]];
  const toScreen = (p: Pt): [number, number] => tr.apply([(p.x + 0.5) * k0, (p.y + 0.5) * k0]);
  const toGrid = (sx: number, sy: number): Pt => {
    const [px, py] = tr.invert([sx, sy]);
    return { x: px / k0 - 0.5, y: py / k0 - 0.5 };
  };
  const smooth = d3.line<[number, number]>().curve(d3.curveCatmullRom);
  const straight = d3.line<[number, number]>();

  const drawProbe = (): void => {
    const { profile } = route.derived;
    const range = route.brush;
    if (range && profile.length > 1) {
      const a = profileAt(profile, range[0]);
      const b = profileAt(profile, range[1]);
      const mid = profile.filter((p) => p.d > range[0] && p.d < range[1]);
      const pts = [a, ...mid, b].filter((p): p is NonNullable<typeof p> => p !== null).map((p) => toScreen(p));
      hi.attr('d', straight(pts)).attr('display', null);
    } else hi.attr('display', 'none');
    const at = route.cursor === null ? null : profileAt(profile, route.cursor);
    if (at) {
      const [x, y] = toScreen(at);
      walker.attr('display', null).attr('transform', `translate(${x},${y})`);
    } else walker.attr('display', 'none');
  };

  const drawScale = (): void => {
    const perMetre = (k0 * tr.k) / CELL;
    const m = [...SCALE_STEPS].reverse().find((s) => s * perMetre <= 110) ?? SCALE_STEPS[0] ?? 10;
    const w = m * perMetre;
    const x = vw - 14 - w / 2;
    scale.attr('transform', `translate(${x},${vh - 16})`);
    scale.select('path').attr('d', `M${-w / 2},-4V0H${w / 2}V-4`);
    scaleText.attr('y', -8).text(`${m} m`);
  };

  const drawRoute = (): void => {
    const pts = route.points.map((p) => toScreen(p));
    const d = pts.length > 1 ? smooth(pts) : null;
    halo.attr('d', d);
    line.attr('d', d);
    const data: Wp[] = route.points.map((p, i) => ({ i, p }));
    wps
      .selectAll<SVGGElement, Wp>('g.wp')
      .data(data, (w) => w.i)
      .join((enter) => {
        const g = enter.append('g').attr('class', 'wp');
        if (interactive) g.append('circle').attr('class', 'hit').attr('r', 18);
        g.append('circle').attr('class', 'dot').attr('r', interactive ? 8 : 3);
        if (interactive) {
          g.append('text').attr('class', 'num').attr('dy', '0.35em');
          g.call(dragWaypoints);
        }
        return g;
      })
      .attr('transform', (w) => `translate(${toScreen(w.p)})`)
      .classed('first', (w) => w.i === 0)
      .classed('last', (w) => w.i === data.length - 1 && data.length > 1)
      .select('text')
      .text((w) => w.i + 1);
    drawProbe();
  };

  const drawView = (): void => {
    terrain.attr('transform', tr.toString());
    labels.each(function (s) {
      const [x, y] = toScreen({ x: s.x - 0.5, y: s.y - 0.5 });
      const shown = x > 24 && x < vw - 24 && y > 12 && y < vh - 12;
      d3.select(this).attr('x', x + 4).attr('y', y - 4).attr('display', shown ? null : 'none');
    });
    drawScale();
    drawRoute();
  };

  const dragged = new WeakMap<Wp, number>();
  const dragWaypoints = d3
    .drag<SVGGElement, Wp>()
    .container(svg.node() as SVGSVGElement)
    .subject((_, w) => {
      const [x, y] = toScreen(w.p);
      return { x, y };
    })
    .on('start', (e, w) => {
      e.sourceEvent.stopPropagation();
      dragged.set(w, 0);
    })
    .on('drag', (e, w) => {
      const [x, y] = toScreen(w.p);
      dragged.set(w, Math.max(dragged.get(w) ?? 0, Math.hypot(e.x - x, e.y - y)));
      route.move(w.i, toGrid(e.x, e.y));
    })
    .on('end', (_, w) => {
      if ((dragged.get(w) ?? 0) < TAP_MOVE) route.remove(w.i);
    });

  zoom.on('zoom', (e: d3.D3ZoomEvent<SVGSVGElement, undefined>) => {
    tr = e.transform;
    drawView();
  });

  const focus = (k: number, gx: number, gy: number): d3.ZoomTransform => {
    const t = d3.zoomIdentity.translate(vw / 2, vh / 2).scale(k).translate(-(gx + 0.5) * k0, -(gy + 0.5) * k0);
    return zoom.constrain()(t, extent(), bounds());
  };
  const centre = (): Pt => toGrid(vw / 2, vh / 2);

  if (interactive) {
    // A plain wheel scrolls the page; ctrl or meta (and trackpad pinch) zooms.
    zoom.filter((e: Event) => {
      if (e.type === 'wheel') return (e as WheelEvent).ctrlKey || (e as WheelEvent).metaKey;
      return !(e as MouseEvent).ctrlKey && !(e as MouseEvent).button;
    });
    svg.call(zoom).on('dblclick.zoom', null);
    const zoomBox = document.createElement('div');
    zoomBox.className = 'ct-zoom';
    const zbtn = (text: string, label: string, act: () => void): void => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = text;
      b.setAttribute('aria-label', label);
      b.addEventListener('click', act);
      zoomBox.append(b);
    };
    const by = (f: number) => (): void => void svg.transition('zoom').duration(250).call(zoom.scaleBy, f);
    zbtn('+', 'Zoom in', by(1.6));
    zbtn('\u2212', 'Zoom out', by(1 / 1.6));
    zbtn('\u21ba', 'Reset zoom', () => view.zoomTo(focus(1, 34, 27), 400));
    parent.append(zoomBox);
    const down = new Map<number, { x: number; y: number; t: number; onWp: boolean }>();
    let multi = false;
    svg
      .on('pointerdown', (e: PointerEvent) => {
        if (down.size > 0) multi = true;
        const [x, y] = d3.pointer(e, svg.node());
        down.set(e.pointerId, { x, y, t: e.timeStamp, onWp: (e.target as Element).closest('.wp') !== null });
      })
      .on('pointerup pointercancel', (e: PointerEvent) => {
        const d = down.get(e.pointerId);
        down.delete(e.pointerId);
        if (down.size > 0) return;
        const was = multi;
        multi = false;
        if (!d || was || d.onWp || e.type !== 'pointerup' || e.button > 0) return;
        const [x, y] = d3.pointer(e, svg.node());
        if (Math.hypot(x - d.x, y - d.y) < TAP_MOVE && e.timeStamp - d.t < 600 && route.points.length < MAX_WAYPOINTS) route.add(toGrid(x, y));
      });
  }

  route.subscribe((change) => (change === 'route' ? drawRoute() : drawProbe()));

  const view: MapView = {
    node: svg.node() as SVGSVGElement,
    resize(w, h) {
      const c = started ? centre() : { x: 34, y: 27 };
      const k = tr.k;
      started = true;
      vw = w;
      vh = h;
      k0 = Math.max(w / v.width, h / v.height);
      svg.attr('width', w).attr('height', h).attr('viewBox', [0, 0, w, h].join(' '));
      zoom.extent(extent()).translateExtent(bounds());
      base.attr('width', v.width * k0).attr('height', v.height * k0);
      const path = d3.geoPath(d3.geoIdentity().scale(k0));
      fills.attr('d', (c2) => path(c2));
      index.attr('d', (c2) => path(c2));
      svg.call(zoom.transform, focus(k, c.x, c.y));
    },
    focus,
    zoomTo(t, ms, done) {
      const run = svg.transition('zoom').duration(ms).ease(d3.easeCubicInOut).call(zoom.transform, t);
      if (done) run.on('end', done);
    },
    setDraw(f) {
      const len = f === null ? 0 : (line.node()?.getTotalLength() ?? 0);
      for (const p of [halo, line]) {
        p.attr('stroke-dasharray', f === null ? null : `${len} ${len}`).attr('stroke-dashoffset', f === null ? null : len * (1 - f));
      }
    },
  };
  return view;
}
