// Mercator flown between cities by interpolating center and scale
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { world } from '../../shared/data.ts';
import { cities, mapColors } from '../../shared/a-geo-data.ts';
import { createStage } from '../../shared/stage.ts';

const stops = [['London', 900], ['Cairo', 500], ['Mumbai', 1400], ['Tokyo', 700], ['Sydney', 1800], ['San Francisco', 900]] as const;

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    async (stage) => {
      const { countries, borders } = await world();
      const { width, height } = stage;
      const { context } = stage.canvas();
      const projection = d3.geoMercator().translate([width / 2, height / 2]);
      const path = d3.geoPath(projection, context);
      const graticule = d3.geoGraticule().step([5, 5])();
      let state = { c: [...cities.London] as [number, number], s: 900 };
      let manual = false;

      function draw(): void {
        projection.center(state.c).scale(state.s);
        context.clearRect(0, 0, width, height);
        context.fillStyle = mapColors.sea;
        context.fillRect(0, 0, width, height);
        context.beginPath();
        path(graticule);
        context.strokeStyle = mapColors.grid;
        context.lineWidth = 0.6;
        context.stroke();
        context.beginPath(), path(countries), (context.fillStyle = mapColors.land), context.fill();
        context.beginPath();
        path(borders);
        context.strokeStyle = '#26503a';
        context.lineWidth = 0.6;
        context.stroke();
        context.strokeStyle = '#fff';
        context.beginPath(), context.moveTo(width / 2 - 9, height / 2), context.lineTo(width / 2 + 9, height / 2), context.moveTo(width / 2, height / 2 - 9), context.lineTo(width / 2, height / 2 + 9), context.stroke();
        context.fillStyle = '#fff';
        context.font = `${stage.preview ? 10 : 13}px ui-monospace, monospace`;
        context.fillText(`center([${state.c[0].toFixed(1)}, ${state.c[1].toFixed(1)}]) scale(${state.s.toFixed(0)})`, 8, height - 8);
        for (const [name, p] of Object.entries(cities)) {
          const q = projection(p as [number, number]);
          if (!q || state.s < 500) continue;
          context.beginPath(), context.arc(q[0], q[1], 3, 0, 2 * Math.PI), (context.fillStyle = mapColors.accent), context.fill();
          if (!stage.preview) context.fillText(name, q[0] + 6, q[1] + 4);
        }
      }
      draw();
      if (stage.bar) {
        slider(stage.bar, 'scale', [120, 3000, 10], state.s, (v) => {
          manual = true;
          state.s = v;
          draw();
        });
        slider(stage.bar, 'center lon', [-180, 180, 0.5], state.c[0], (v) => {
          manual = true;
          state.c = [v, state.c[1]];
          draw();
        });
        slider(stage.bar, 'center lat', [-70, 70, 0.5], state.c[1], (v) => {
          manual = true;
          state.c = [state.c[0], v];
          draw();
        });
      }
      // Fly: interpolateZoom-free but smooth, an eased blend of centre (along a great arc) and log-scale.
      let k = 0, t0 = performance.now();
      stage.own(
        d3.timer(() => {
          if (manual) return;
          const dur = 3200;
          const u = (performance.now() - t0) / dur;
          const [fromName, fromS] = stops[k % stops.length]!;
          const [toName, toS] = stops[(k + 1) % stops.length]!;
          const e = d3.easeCubicInOut(Math.min(1, u));
          const arc = d3.geoInterpolate(cities[fromName], cities[toName]);
          state = { c: arc(e) as [number, number], s: Math.exp(d3.interpolateNumber(Math.log(fromS), Math.log(toS))(e)) * (1 - 0.35 * Math.sin(Math.PI * e)) };
          draw();
          if (u > 1.25) {
            k++;
            t0 = performance.now();
          }
        }),
      );
    },
    { height: 440 },
  );

export default mount;
