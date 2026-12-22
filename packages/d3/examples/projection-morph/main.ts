// A world map morphing between projections by blending their raw functions
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { select } from '../../shared/controls.ts';
import { world } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

// Raw projections map [λ, φ] in radians to a plane; any two can be blended point by point.
const raws = {
  geoEqualEarthRaw: d3.geoEqualEarthRaw,
  // A conic raw is made by its factory from two standard parallels, in radians.
  geoConicEqualAreaRaw: d3.geoConicEqualAreaRaw((20 * Math.PI) / 180, (50 * Math.PI) / 180),
  geoEquirectangularRaw: d3.geoEquirectangularRaw,
  geoAzimuthalEquidistantRaw: d3.geoAzimuthalEquidistantRaw,
  geoNaturalEarth1Raw: d3.geoNaturalEarth1Raw,
} as const;
type RawName = keyof typeof raws;
const names = Object.keys(raws) as RawName[];

const blend = (a: d3.GeoRawProjection, b: d3.GeoRawProjection, t: number): d3.GeoRawProjection =>
  (λ, φ) => {
    const [x0, y0] = a(λ, φ);
    const [x1, y1] = b(λ, φ);
    return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t];
  };

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    async (stage) => {
      const { countries, borders } = await world();
      const { width, height, preview } = stage;
      const { context } = stage.canvas();
      const extent: [[number, number], [number, number]] = [[6, 6], [width - 6, height - (preview ? 20 : 26)]];

      // geoProjectionMutator wraps a raw factory; calling mutate again swaps the raw in place.
      let from: RawName = 'geoEqualEarthRaw';
      let to: RawName = from;
      // @types/d3-geo types mutate as taking no arguments; it passes its arguments to the factory.
      const mutate = d3.geoProjectionMutator((t: number) => blend(raws[from], raws[to], t)) as (t: number) => d3.GeoProjection;
      const projection = mutate(0).rotate([-10, 0]).precision(0.4);
      const path = d3.geoPath(projection, context);
      const graticule = d3.geoGraticule10();
      const sphere = { type: 'Sphere' } as const;

      function render(t: number): void {
        mutate(t);
        projection.fitExtent(extent, sphere); // each blend has its own size: refit every frame
        context.clearRect(0, 0, width, height);
        context.beginPath(), path(sphere), (context.fillStyle = '#0b1d30'), context.fill();
        context.beginPath(), path(graticule), (context.strokeStyle = 'rgba(160,190,230,0.2)'), context.stroke();
        context.beginPath(), path(countries), (context.fillStyle = '#d8b863'), context.fill();
        context.beginPath();
        path(borders);
        context.strokeStyle = '#0b1d30';
        context.lineWidth = 0.5;
        context.stroke();
        context.beginPath();
        path(sphere);
        context.strokeStyle = '#8fb3d9';
        context.lineWidth = 1;
        context.stroke();
        context.font = `${preview ? 10 : 13}px ui-monospace, monospace`;
        context.textAlign = 'center';
        context.fillStyle = '#c8c8c8';
        context.fillText(t < 0.5 ? from : to, width / 2, height - (preview ? 6 : 8));
      }

      // A transition with no element of its own: tween drives t from 0 to 1, eased.
      const morph = (next: RawName) => {
        if (next === to) return;
        from = to;
        to = next;
        d3.select(context.canvas)
          .transition()
          .duration(preview ? 1600 : 2200)
          .ease(d3.easeCubicInOut)
          .tween('morph', () => (t: number) => render(t));
      };

      render(1);
      // Step through the projections on a loop until the full view's select picks one.
      let picked = false;
      const menu = stage.bar && select(stage.bar, 'projection', names, from, (v) => ((picked = true), morph(v)));
      let i = 0;
      stage.every(preview ? 2600 : 3600, () => {
        if (picked) return;
        morph(names[(i = (i + 1) % names.length)] ?? 'geoEqualEarthRaw');
        if (menu) menu.value = to;
      });
    },
    { height: 480 },
  );

export default mount;
