// A geoTransform whose point() ripples lon-lat space
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { world } from '../../shared/data.ts';
import { mapColors } from '../../shared/a-geo-data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    async (stage) => {
      const { countries } = await world();
      const { width, height } = stage;
      const { context } = stage.canvas();
      const base = d3.geoEquirectangular().fitExtent([[6, 16], [width - 6, height - 6]], { type: 'Sphere' });
      let amp = 14, waves = 3, phase = 0;
      let count = 0;

      // The transform receives raw [lon, lat]; it hands a moved screen point on to the stream.
      const ripple = d3.geoTransform({
        point(lon: number, lat: number) {
          const [x, y] = base([lon, lat])!;
          this.stream.point(x + amp * Math.sin((lat / 180) * waves * Math.PI * 2 + phase), y + amp * 0.6 * Math.cos((lon / 360) * waves * Math.PI * 2 + phase));
        },
      });
      const path = d3.geoPath(ripple, context);
      // A transform stream has no sphere() unless you give it one: the graticule's outline polygon stands in.
      const outline = d3.geoGraticule().outline();
      const graticule = d3.geoGraticule().step([15, 15]).precision(2)();
      // geoStream walks any GeoJSON and calls a stream's point() for every vertex.
      d3.geoStream(countries, { point: () => count++, lineStart() {}, lineEnd() {}, polygonStart() {}, polygonEnd() {}, sphere() {} });

      function draw(): void {
        context.clearRect(0, 0, width, height);
        context.beginPath(), path(outline), (context.fillStyle = mapColors.sea), context.fill();
        context.beginPath(), path(graticule), (context.strokeStyle = mapColors.grid), context.stroke();
        context.beginPath(), path(countries), (context.fillStyle = mapColors.land), context.fill();
        context.strokeStyle = mapColors.border;
        context.lineWidth = 0.4;
        context.stroke();
        context.fillStyle = '#e8eef7';
        context.font = `${stage.preview ? 10 : 13}px ui-monospace, monospace`;
        context.fillText(`geoTransform({point}) · amp ${amp.toFixed(0)} · ${count.toLocaleString()} vertices streamed`, 8, 12);
      }
      draw();
      if (stage.bar) {
        slider(stage.bar, 'amplitude', [0, 40, 1], amp, (v) => ((amp = v), draw()));
        slider(stage.bar, 'waves', [1, 8, 0.5], waves, (v) => ((waves = v), draw()));
        slider(stage.bar, 'phase', [0, 6.28, 0.05], phase, (v) => ((phase = v), draw()));
      } else {
        stage.own(d3.timer((ms) => {
          phase = ms / 500;
          amp = 8 + 6 * Math.sin(ms / 1500);
          draw();
        }));
      }
    },
    { height: 420 },
  );

export default mount;
