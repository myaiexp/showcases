// The map: ocean, graticule, draggable countries, home ghosts and Tissot circles; glides and morphs
import * as d3 from 'd3';
import type { Stage } from '../../shared/stage.ts';
import { ACCENTS, TISSOT_KM } from './data.ts';
import type { Country, Model } from './model.ts';
import { EARTH_KM, type LonLat } from './move.ts';
import { createProjector, type Kind } from './projections.ts';

export interface MapView {
  node: SVGSVGElement;
  model: Model;
  readonly kind: Kind;
  readonly busy: boolean;
  readonly tissot: boolean;
  readonly selected: string;
  /** Sizes the map and redraws it (a morph in progress is finished at its target). */
  resize(width: number, height: number): void;
  select(id: string): void;
  /** Slides a country's centroid to `to` along the great circle. */
  glide(id: string, to: LonLat, ms: number, done?: () => void): void;
  /** Morphs to another map; ignored while one is running. */
  morphTo(kind: Kind, ms: number, done?: () => void): void;
  showTissot(on: boolean, ms: number): void;
  /** Sends every moved country home with a transition. */
  reset(ms: number, done?: () => void): void;
  onChange(fn: () => void): void;
}

interface Task {
  start: number;
  ms: number;
  run: (k: number) => void;
  done?: () => void;
}

/** 60 equal discs on a 30° grid. Every map is turned 10° (its seam is the 170° meridian), so the columns
 * start at -160°: none then touches the seam, where a disc would be cut in two and drawn as a band. */
function tissotCircles(): GeoJSON.Polygon[] {
  const circle = d3.geoCircle().radius(((TISSOT_KM / EARTH_KM) * 180) / Math.PI).precision(4);
  const out: GeoJSON.Polygon[] = [];
  for (let lat = -60; lat <= 60; lat += 30) for (let lon = -160; lon < 180; lon += 30) out.push(circle.center([lon, lat])());
  return out;
}

export function createMap(stage: Stage, model: Model): MapView {
  const projector = createProjector();
  let kind: Kind = 'mercator';
  let morphTarget: Kind = kind;
  let busy = false;
  let morphDone: (() => void) | undefined;
  let tissot = false;
  let tissotShown = false;
  let selected = 'Greenland';
  let ghostKey = '';
  const listeners: (() => void)[] = [];
  const emit = (): void => listeners.forEach((fn) => fn());

  const svg = d3.create('svg').attr('class', stage.preview ? 'ts-map' : 'ts-map full');
  stage.root.append(svg.node()!);
  const ocean = svg.append('path').attr('class', 'ocean');
  const grat = svg.append('path').attr('class', 'grat');
  const landG = svg.append('g').attr('class', 'land');
  const ghostG = svg.append('g').attr('class', 'ghosts');
  const tissotG = svg.append('g').attr('class', 'tissot').style('opacity', 0).style('display', 'none');

  const landSel = landG
    .selectAll<SVGPathElement, Country>('path')
    .data(model.countries, (c) => c.id)
    .join('path')
    .attr('class', 'country')
    .attr('aria-label', (c) => c.name);
  const circles = tissotCircles();
  const tissotSel = tissotG.selectAll<SVGPathElement, GeoJSON.Polygon>('path').data(circles).join('path');
  const graticule = d3.geoGraticule().step([30, 30])();
  const path = (): d3.GeoPath => d3.geoPath(projector.projection);
  let geo: d3.GeoPath | null = null;

  // Accent colours are handed out in turn and kept while a country stays moved.
  const accent = new Map<string, string>();
  const colourOf = (id: string): string => {
    let c = accent.get(id);
    if (!c) {
      const used = new Set(accent.values());
      c = ACCENTS.find((a) => !used.has(a)) ?? ACCENTS[accent.size % ACCENTS.length] ?? '#ffb347';
      accent.set(id, c);
    }
    return c;
  };

  const drawCountry = (id: string): void => {
    const node = landSel.filter((c) => c.id === id);
    node.attr('d', geo?.(model.land(id)) ?? '');
  };
  const paintClasses = (): void => {
    landSel
      .classed('moved', (c) => model.isMoved(c.id))
      .classed('selected', (c) => c.id === selected)
      .style('--accent', (c) => (model.isMoved(c.id) ? colourOf(c.id) : null));
  };
  const syncGhosts = (): void => {
    const ids = model.moved();
    const key = ids.join('|');
    if (key === ghostKey) return;
    ghostKey = key;
    for (const id of [...accent.keys()]) if (!model.isMoved(id)) accent.delete(id);
    ghostG
      .selectAll<SVGPathElement, string>('path')
      .data(ids, (id) => id)
      .join('path')
      .attr('class', 'ghost')
      .attr('d', (id) => geo?.(model.byId.get(id)!.land) ?? '');
    paintClasses();
  };
  const drawAll = (): void => {
    geo = path();
    ocean.attr('d', geo({ type: 'Sphere' }));
    grat.attr('d', geo(graticule));
    landSel.attr('d', (c) => geo!(model.land(c.id)) ?? '');
    ghostG.selectAll<SVGPathElement, string>('path').attr('d', (id) => geo!(model.byId.get(id)!.land) ?? '');
    if (tissotShown) tissotSel.attr('d', (d) => geo!(d) ?? '');
  };
  const rest = (): void => {
    projector.set(kind, kind, 0);
    drawAll();
  };

  const place = (id: string, to: LonLat): void => {
    model.setTarget(id, to);
    geo ??= path();
    drawCountry(id);
    syncGhosts();
    emit();
  };

  // One timer, owned by the stage, that runs while any glide is in flight.
  const tasks = new Map<string, Task>();
  const tick = (): void => {
    const now = d3.now();
    for (const [key, t] of [...tasks]) {
      const k = Math.min(1, (now - t.start) / t.ms);
      t.run(k);
      if (k >= 1) {
        tasks.delete(key);
        t.done?.();
      }
    }
    if (tasks.size === 0) loop.stop();
  };
  const loop = stage.own(d3.timer(tick));
  loop.stop();

  let grab: [number, number] = [0, 0];
  const drag = d3
    .drag<SVGPathElement, Country, { x: number; y: number }>()
    .container(svg.node()!)
    .subject((event: d3.D3DragEvent<SVGPathElement, Country, { x: number; y: number }>) => ({ x: event.x, y: event.y }))
    .filter((event: MouseEvent) => !busy && !event.button)
    .on('start', function (event, c) {
      tasks.delete(c.id);
      d3.select(this).interrupt('home').raise();
      selected = c.id;
      paintClasses();
      const at = projector.projection(model.target(c.id));
      grab = at && Number.isFinite(at[0]) ? [at[0] - event.x, at[1] - event.y] : [0, 0];
      emit();
    })
    .on('drag', (event, c) => {
      const to = projector.invert(kind, [event.x + grab[0], event.y + grab[1]]);
      if (to) place(c.id, to);
    });
  if (!stage.preview) landSel.call(drag);

  const view: MapView = {
    node: svg.node()!,
    model,
    get kind() {
      return kind;
    },
    get busy() {
      return busy;
    },
    get tissot() {
      return tissot;
    },
    get selected() {
      return selected;
    },
    resize(width, height) {
      svg.interrupt('morph');
      const pending = busy ? morphDone : undefined;
      if (busy) {
        busy = false;
        kind = morphTarget;
        morphDone = undefined;
      }
      svg.attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      projector.fit(width, height);
      rest();
      paintClasses();
      emit();
      pending?.();
    },
    select(id) {
      selected = id;
      paintClasses();
      emit();
    },
    glide(id, to, ms, done) {
      const from = model.target(id);
      const along = d3.geoInterpolate(from, to);
      tasks.set(id, { start: d3.now(), ms, run: (k) => place(id, along(d3.easeCubicInOut(k))), done });
      loop.restart(tick);
    },
    morphTo(to, ms, done) {
      if (busy || to === kind) return done?.();
      busy = true;
      morphDone = done;
      morphTarget = to;
      const from = kind;
      svg
        .transition('morph')
        .duration(ms)
        .ease(d3.easeCubicInOut)
        .tween('projection', () => (t: number) => {
          projector.set(from, to, t);
          drawAll();
        })
        .on('end', () => {
          busy = false;
          kind = to;
          morphDone = undefined;
          rest();
          emit();
          done?.();
        });
      emit();
    },
    showTissot(on, ms) {
      tissot = on;
      if (on) {
        tissotShown = true;
        tissotG.style('display', null);
        tissotSel.attr('d', (d) => geo?.(d) ?? '');
      }
      tissotG
        .transition('fade')
        .duration(ms)
        .style('opacity', on ? 1 : 0)
        .on('end', () => {
          if (!tissot) {
            tissotShown = false;
            tissotG.style('display', 'none');
          }
        });
      emit();
    },
    reset(ms, done) {
      const ids = new Set(model.moved());
      for (const id of ids) tasks.delete(id);
      if (ids.size === 0) return done?.();
      let left = ids.size;
      landSel
        .filter((c) => ids.has(c.id))
        .transition('home')
        .duration(ms)
        .ease(d3.easeCubicInOut)
        .tween('home', (c) => {
          const along = d3.geoInterpolate(model.target(c.id), c.home);
          return (t) => place(c.id, along(t));
        })
        .on('end', (c) => {
          model.clear(c.id);
          drawCountry(c.id);
          syncGhosts();
          emit();
          if (--left === 0) done?.();
        });
    },
    onChange(fn) {
      listeners.push(fn);
    },
  };
  return view;
}
