// geoProjectionMutator: a raw (lambda
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { world } from '../../shared/data.ts';
import { mapColors } from '../../shared/a-geo-data.ts';
import { createStage } from '../../shared/stage.ts';

type Raw = d3.GeoRawProjection;

// Raw projection factory: t = 0 is equirectangular (x = λ), t = 1 is sinusoidal (x = λ cos φ).
const blend = (t: number): Raw => {
  const raw = ((lambda: number, phi: number) => [lambda * (1 - t + t * Math.cos(phi)), phi]) as Raw;
  raw.invert = (x: number, y: number) => [x / (1 - t + t * Math.cos(y)), y];
  return raw;
};

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    async (stage) => {
      const { land } = await world();
      const { width, height } = stage;
      const { canvas, context } = stage.canvas();
      // The typings give the mutate function no parameters; it forwards its arguments to the factory.
      const mutate = d3.geoProjectionMutator(blend) as unknown as (t: number) => d3.GeoProjection;
      const projection = mutate(0);
      const path = d3.geoPath(projection, context);
      const graticule = d3.geoGraticule().step([10, 10])();
      let t = 0;
      let pointer: [number, number] | null = null;
      canvas.addEventListener('pointermove', (e) => (pointer = d3.pointer(e)));
      canvas.addEventListener('pointerleave', () => (pointer = null));

      function draw(): void {
        mutate(t);
        projection.fitExtent([[8, 22], [width - 8, height - 8]], { type: 'Sphere' });
        context.clearRect(0, 0, width, height);
        context.beginPath(), path({ type: 'Sphere' }), (context.fillStyle = mapColors.sea), context.fill();
        context.beginPath(), path(graticule), (context.strokeStyle = mapColors.grid), context.stroke();
        context.beginPath(), path(land), (context.fillStyle = mapColors.land), context.fill();
        context.beginPath(), path({ type: 'Sphere' }), (context.strokeStyle = mapColors.line), context.stroke();
        context.fillStyle = '#e8eef7';
        context.font = `${stage.preview ? 10 : 13}px ui-monospace, monospace`;
        let text = `geoProjectionMutator(blend)(${t.toFixed(2)})`;
        if (pointer) {
          const ll = projection.invert!(pointer);
          if (ll && Math.abs(ll[0]) <= 180 && Math.abs(ll[1]) <= 90) text += `  invert → [${ll[0].toFixed(0)}°, ${ll[1].toFixed(0)}°]`;
        }
        context.fillText(text, 8, 14);
      }
      draw();
      if (stage.bar) slider(stage.bar, 'blend t', [0, 1, 0.01], t, (v) => ((t = v), draw()));
      canvas.addEventListener('pointermove', () => draw());
      if (stage.preview) stage.own(d3.timer((ms) => ((t = 0.5 - 0.5 * Math.cos(ms / 1000)), draw())));
    },
    { height: 420 },
  );

export default mount;
