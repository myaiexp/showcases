// Canvas map for A5 examples: a zoomable globe or flat world, land, cell drawing
//
// `const map = createMap(stage, { center, km })`, then `map.render(() => { ...map.cell(ring, style) })`
// and `map.redraw()` whenever the state changes. Rings come straight from `cellToBoundary`.
import { geoCentroid, geoDistance, geoEquirectangular, geoGraticule10, geoOrthographic, geoPath } from 'd3-geo';
import type { Geometry } from 'geojson';
import type { Stage } from './stage.ts';
import { borders, land, ll, type LonLat } from './world.ts';

export { ll, lls, type LonLat } from './world.ts';
export type { GeoMap, MapOptions, Pt, Style } from './map-types.ts';
import type { GeoMap, MapOptions, Pt, Style } from './map-types.ts';

const EARTH_KM = 6371.0088;

/**
 * A5 rings follow GeoJSON (RFC 7946): counter-clockwise exteriors. d3-geo reads a spherical
 * polygon's inside as the area on the right of travel, so it needs them reversed, or it fills
 * the whole globe except the cell.
 */
const forD3 = (ring: readonly Pt[]): [number, number][] => ring.map(([x, y]) => [x, y] as [number, number]).reverse();

const isPoints = (t: Geometry | readonly Pt[]): t is readonly Pt[] => Array.isArray(t);

export function createMap(stage: Stage, opts: MapOptions = {}): GeoMap {
  const { width, height } = stage;
  const dpr = stage.preview ? 1 : Math.min(window.devicePixelRatio || 1, 2);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  canvas.style.cssText = `display:block;width:${width}px;height:${height}px;touch-action:none`;
  stage.root.append(canvas);
  const ctx = canvas.getContext('2d')!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const globe = (opts.view ?? 'globe') === 'globe';
  const fullScale = Math.min(width, height) / 2 - 4;
  const projection = globe
    ? geoOrthographic().translate([width / 2, height / 2]).clipAngle(90)
    : geoEquirectangular().fitExtent([[2, 2], [width - 2, height - 2]], { type: 'Sphere' });
  projection.clipExtent([[0, 0], [width, height]]).precision(0.4);
  const path = geoPath(projection, ctx);

  let center: LonLat = ll(...(opts.center ?? [10, 25]));
  let km = opts.km ?? (width * EARTH_KM) / fullScale;
  const apply = (): void => {
    if (!globe) return;
    projection.rotate([-center[0], -center[1]]).scale(Math.max(fullScale * 0.2, (width * EARTH_KM) / km));
  };
  apply();

  let draw: () => void = () => {};
  const showLand = opts.land ?? true;
  const graticule = opts.graticule ? geoGraticule10() : null;

  const stroke = (s: Style): void => {
    if (s.fill) {
      ctx.fillStyle = s.fill;
      ctx.fill();
    }
    if (s.stroke) {
      ctx.strokeStyle = s.stroke;
      ctx.lineWidth = s.width ?? 1;
      ctx.setLineDash(s.dash ?? []);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  };

  const map: GeoMap = {
    canvas,
    ctx,
    projection,
    path,
    width,
    height,
    get center() {
      return center;
    },
    get km() {
      return km;
    },
    render(fn) {
      draw = fn;
    },
    redraw() {
      ctx.clearRect(0, 0, width, height);
      ctx.beginPath();
      path({ type: 'Sphere' });
      ctx.fillStyle = '#0f1d30';
      ctx.fill();
      if (graticule) {
        ctx.beginPath();
        path(graticule);
        ctx.strokeStyle = 'rgba(160,190,230,0.12)';
        ctx.lineWidth = 0.6;
        ctx.stroke();
      }
      if (showLand) {
        ctx.beginPath();
        path(land());
        ctx.fillStyle = '#26364b';
        ctx.fill();
        ctx.beginPath();
        path(borders());
        ctx.strokeStyle = 'rgba(190,210,235,0.18)';
        ctx.lineWidth = 0.6;
        ctx.stroke();
      }
      draw();
      if (globe) {
        ctx.beginPath();
        path({ type: 'Sphere' });
        ctx.strokeStyle = 'rgba(160,190,230,0.35)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    },
    view(c, k) {
      center = ll(c[0], c[1]);
      if (k !== undefined) km = k;
      apply();
      map.redraw();
    },
    fit(target, margin = 1.25) {
      const g: Geometry = isPoints(target) ? { type: 'MultiPoint', coordinates: target.map(([x, y]) => [x, y]) } : target;
      const [cx, cy] = geoCentroid(g);
      const c = ll(cx, cy);
      // Measure the target on a unit orthographic globe facing its centre: its extent there is in
      // Earth radii, so the wider of width and (height scaled to the canvas) sets the ground width.
      const local = geoOrthographic().rotate([-cx, -cy]).scale(1).translate([0, 0]);
      const [[x0, y0], [x1, y1]] = geoPath(local).bounds(g);
      const across = Math.max(x1 - x0, ((y1 - y0) * width) / height);
      map.view(c, Math.max(0.001, (Number.isFinite(across) ? across : 0) * EARTH_KM * margin));
    },
    cell(ring, style) {
      if (ring.length < 3) return;
      ctx.beginPath();
      path({ type: 'Polygon', coordinates: [forD3(ring)] });
      stroke(style);
    },
    cells(rings, style) {
      const polys = rings.filter((r) => r.length >= 3).map((r) => [forD3(r)]);
      ctx.beginPath();
      path({ type: 'MultiPolygon', coordinates: polys });
      stroke(style);
    },
    line(points, style) {
      ctx.beginPath();
      path({ type: 'LineString', coordinates: points.map(([x, y]) => [x, y]) });
      stroke({ ...style, fill: undefined });
    },
    shape(geometry, style) {
      ctx.beginPath();
      path(geometry);
      stroke(style);
    },
    dot(at, radius, fill, strokeColor) {
      const p = map.project(at);
      if (!p) return;
      ctx.beginPath();
      ctx.arc(p[0], p[1], radius, 0, Math.PI * 2);
      ctx.fillStyle = fill;
      ctx.fill();
      if (strokeColor) {
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    },
    label(at, text, o = {}) {
      const p = map.project(at);
      if (!p) return;
      ctx.font = `${o.size ?? 12}px ui-monospace, monospace`;
      ctx.textAlign = o.align ?? 'left';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(5,10,20,0.85)';
      ctx.strokeText(text, p[0] + (o.dx ?? 0), p[1] + (o.dy ?? 0));
      ctx.fillStyle = o.color ?? '#e5e9f0';
      ctx.fillText(text, p[0] + (o.dx ?? 0), p[1] + (o.dy ?? 0));
    },
    project(at) {
      if (globe && geoDistance([at[0], at[1]], center) > Math.PI / 2) return null;
      const p = projection([at[0], at[1]]);
      return p ? [p[0], p[1]] : null;
    },
    onClick(fn) {
      if (stage.preview) return;
      canvas.addEventListener(
        'click',
        (e) => {
          if (dragged) return;
          const p = projection.invert?.([e.offsetX, e.offsetY]);
          if (p && Number.isFinite(p[0])) fn(ll(p[0], p[1]));
        },
        { signal: stage.signal },
      );
    },
    onMove(fn) {
      if (stage.preview) return;
      canvas.addEventListener(
        'pointermove',
        (e) => {
          if (down) return;
          const p = projection.invert?.([e.offsetX, e.offsetY]);
          fn(p && Number.isFinite(p[0]) ? ll(p[0], p[1]) : null);
        },
        { signal: stage.signal },
      );
      canvas.addEventListener('pointerleave', () => fn(null), { signal: stage.signal });
    },
  };

  // Drag to turn the globe (full view). A click that moved more than a few pixels counts as a drag.
  let down: { x: number; y: number; c: LonLat } | null = null;
  let dragged = false;
  if (globe && !stage.preview && (opts.drag ?? true)) {
    canvas.style.cursor = 'grab';
    canvas.addEventListener(
      'pointerdown',
      (e) => {
        down = { x: e.clientX, y: e.clientY, c: center };
        dragged = false;
      },
      { signal: stage.signal },
    );
    window.addEventListener(
      'pointermove',
      (e) => {
        if (!down) return;
        const dx = e.clientX - down.x;
        const dy = e.clientY - down.y;
        if (Math.hypot(dx, dy) > 4) dragged = true;
        if (!dragged) return;
        const deg = 180 / Math.PI / projection.scale();
        const lat = Math.max(-89, Math.min(89, down.c[1] + dy * deg));
        map.view([down.c[0] - dx * deg, lat]);
      },
      { signal: stage.signal },
    );
    window.addEventListener('pointerup', () => (down = null), { signal: stage.signal });
  }
  return map;
}
