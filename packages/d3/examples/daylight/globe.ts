// The lit globe on canvas: ocean, land, graticule, night with soft twilight, sun and pin; drag turns it, a tap moves the pin
import * as d3 from 'd3';
import { fitCanvas } from '../../shared/canvas.ts';
import { clamp, wrapLon, type LonLat, type Store } from './state.ts';
import { dateOf, subsolar } from './sun.ts';

export interface Globe {
  resize(w: number, h: number): void;
  draw(): void;
}

export interface GlobeOptions {
  interactive: boolean;
  /** Called when the view turned (a drag), so the owner redraws. */
  onTurn(): void;
  /** Where the globe looks at first. */
  center: LonLat;
}

/** Night is deepest in the middle: four overlapping circles around the antisolar point, about 0.75 alpha at the centre. */
const NIGHT_STEPS: [number, number][] = [
  [90, 0.52],
  [84, 0.14],
  [78, 0.14],
  [72, 0.14],
];
const TAP_SLOP = 5;
const MAX_TILT = 70;

export function createGlobe(canvas: HTMLCanvasElement, store: Store, land: d3.GeoPermissibleObjects, opts: GlobeOptions): Globe {
  const proj = d3.geoOrthographic().clipAngle(90).precision(0.4);
  const circle = d3.geoCircle();
  const graticule = d3.geoGraticule10();
  const sphere: d3.GeoPermissibleObjects = { type: 'Sphere' };
  let ctx = fitCanvas(canvas, 1, 1);
  let width = 1;
  let height = 1;
  let [lon0, lat0] = opts.center;

  function resize(w: number, h: number): void {
    width = Math.max(1, w);
    height = Math.max(1, h);
    ctx = fitCanvas(canvas, width, height);
    proj.translate([width / 2, height / 2]).scale(Math.max(20, Math.min(width, height) / 2 - 5));
  }

  const visible = (p: LonLat): boolean => d3.geoDistance(p, [lon0, lat0]) < Math.PI / 2 - 0.01;

  function draw(): void {
    const s = store.get();
    const r = proj.scale();
    const path = d3.geoPath(proj, ctx);
    const sun = subsolar(dateOf(s.day, s.hour));
    proj.rotate([-lon0, -lat0]);
    ctx.clearRect(0, 0, width, height);

    const sea = ctx.createRadialGradient(width / 2 - r * 0.35, height / 2 - r * 0.4, r * 0.1, width / 2, height / 2, r * 1.05);
    sea.addColorStop(0, '#2a7db0');
    sea.addColorStop(1, '#0f4468');
    ctx.beginPath();
    path(sphere);
    ctx.fillStyle = sea;
    ctx.fill();

    ctx.beginPath();
    path(graticule);
    ctx.strokeStyle = 'rgba(220,240,255,0.14)';
    ctx.lineWidth = 0.6;
    ctx.stroke();

    ctx.beginPath();
    path(land);
    ctx.fillStyle = '#a3bf86';
    ctx.fill();
    ctx.strokeStyle = 'rgba(30,50,40,0.5)';
    ctx.lineWidth = 0.5;
    ctx.stroke();

    circle.center([sun[0] + 180, -sun[1]]);
    for (const [radius, alpha] of NIGHT_STEPS) {
      ctx.beginPath();
      path(circle.radius(radius)());
      ctx.fillStyle = `rgba(4,10,44,${alpha})`;
      ctx.fill();
    }

    ctx.beginPath();
    path(sphere);
    ctx.strokeStyle = 'rgba(160,210,255,0.4)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    if (visible(sun)) {
      const p = proj(sun);
      if (p) {
        const glow = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], r * 0.13 + 8);
        glow.addColorStop(0, 'rgba(255,220,120,0.95)');
        glow.addColorStop(1, 'rgba(255,200,90,0)');
        ctx.fillStyle = glow;
        ctx.fillRect(p[0] - r, p[1] - r, r * 2, r * 2);
        ctx.beginPath();
        ctx.arc(p[0], p[1], 4.5, 0, 2 * Math.PI);
        ctx.fillStyle = '#fff2b8';
        ctx.fill();
      }
    }
    const pin: LonLat = [s.lon, s.lat];
    if (visible(pin)) {
      const p = proj(pin);
      if (p) {
        ctx.beginPath();
        ctx.arc(p[0], p[1], 6, 0, 2 * Math.PI);
        ctx.fillStyle = '#ff7a59';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();
      }
    }
  }

  if (opts.interactive) {
    let start = { x: 0, y: 0, lon: 0, lat: 0 };
    let moved = 0;
    const drag = d3
      .drag<HTMLCanvasElement, unknown>()
      .container(canvas)
      .on('start', (event: d3.D3DragEvent<HTMLCanvasElement, unknown, unknown>) => {
        start = { x: event.x, y: event.y, lon: lon0, lat: lat0 };
        moved = 0;
      })
      .on('drag', (event: d3.D3DragEvent<HTMLCanvasElement, unknown, unknown>) => {
        const dx = event.x - start.x;
        const dy = event.y - start.y;
        moved = Math.max(moved, Math.hypot(dx, dy));
        if (moved < TAP_SLOP) return;
        const k = 62 / proj.scale();
        lon0 = wrapLon(start.lon - dx * k);
        lat0 = clamp(start.lat + dy * k, -MAX_TILT, MAX_TILT);
        opts.onTurn();
      })
      .on('end', (event: d3.D3DragEvent<HTMLCanvasElement, unknown, unknown>) => {
        if (moved >= TAP_SLOP) return;
        const [cx, cy] = proj.translate();
        if (Math.hypot(event.x - cx, event.y - cy) > proj.scale()) return;
        const at = proj.invert?.([event.x, event.y]);
        if (!at || !Number.isFinite(at[0]) || !Number.isFinite(at[1])) return;
        store.set({ lon: wrapLon(at[0]), lat: clamp(at[1], -90, 90) });
      });
    d3.select(canvas).call(drag);
  }

  return { resize, draw };
}
