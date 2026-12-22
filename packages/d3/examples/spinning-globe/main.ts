// A canvas globe: orthographic, spun by a timer, turned by drag, named on hover
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { world } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    async (stage) => {
      const { countries, borders } = await world();
      const { width, height } = stage;
      const { canvas, context } = stage.canvas();

      // An orthographic projection fitted to the box; the sphere outline is the globe's edge.
      const projection = d3
        .geoOrthographic()
        .rotate([-15, -30])
        .fitExtent([[6, 6], [width - 6, height - 6]], { type: 'Sphere' })
        .precision(0.3);
      const path = d3.geoPath(projection, context);
      const graticule = d3.geoGraticule10();
      let picked: (typeof countries.features)[number] | undefined;

      function render(): void {
        context.clearRect(0, 0, width, height);
        context.beginPath(), path({ type: 'Sphere' }), (context.fillStyle = '#0b1d30'), context.fill();
        context.beginPath(), path(graticule), (context.strokeStyle = 'rgba(160,190,230,0.18)'), context.stroke();
        context.beginPath(), path(countries), (context.fillStyle = '#4c7a5a'), context.fill();
        if (picked) context.beginPath(), path(picked), (context.fillStyle = '#e9c46a'), context.fill();
        context.beginPath();
        path(borders);
        context.strokeStyle = '#0b1d30';
        context.lineWidth = 0.6;
        context.stroke();
        context.beginPath();
        path({ type: 'Sphere' });
        context.strokeStyle = '#8fb3d9';
        context.lineWidth = 1.2;
        context.stroke();
        if (picked) {
          const [x, y] = path.centroid(picked);
          context.font = `600 ${stage.preview ? 11 : 14}px system-ui, sans-serif`;
          context.textAlign = 'center';
          context.fillStyle = '#fff';
          context.fillText(picked.properties.name, x, y - 8);
        }
      }

      // Which country is at a point of the canvas? invert it to [lon, lat], then test each shape.
      function countryAt(x: number, y: number) {
        const lonlat = projection.invert?.([x, y]);
        if (!lonlat || Number.isNaN(lonlat[0])) return undefined;
        const [λ, φ] = projection.rotate();
        if (d3.geoDistance(lonlat, [-λ, -φ]) > Math.PI / 2) return undefined; // the far side
        return countries.features.find((f) => d3.geoContains(f, lonlat));
      }

      // Drag turns the globe: pixels moved become degrees, scaled so the surface follows the pointer.
      let dragging = false;
      d3.select(canvas).call(
        d3
          .drag<HTMLCanvasElement, unknown>()
          .on('start', () => (dragging = true))
          .on('drag', (event) => {
            const k = 75 / projection.scale();
            const [λ, φ] = projection.rotate();
            projection.rotate([λ + event.dx * k, Math.max(-90, Math.min(90, φ - event.dy * k))]);
          })
          .on('end', () => (dragging = false)),
      );
      d3.select(canvas)
        .on('pointermove', (event) => (picked = countryAt(...d3.pointer(event))))
        .on('pointerleave', () => (picked = undefined));

      // A d3.timer redraws every frame and spins the globe when nobody is dragging it.
      let last = 0;
      let frame = 0;
      stage.own(
        d3.timer((elapsed) => {
          const dt = elapsed - last;
          last = elapsed;
          if (!dragging) {
            const [λ, φ, γ] = projection.rotate();
            projection.rotate([λ + dt * 0.012, φ, γ]);
          }
          // A card has no pointer: name whatever country sits at the centre, a few times a second.
          if (stage.preview && frame++ % 12 === 0) picked = countryAt(width / 2, height / 2);
          render();
        }),
      );
    },
    { height: 480 },
  );

export default mount;
