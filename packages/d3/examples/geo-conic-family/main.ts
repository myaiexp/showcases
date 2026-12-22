// Four conic projections with the same two standard parallels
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
      // Antarctica would reach the cone's apex (a point at infinity for the conformal one): leave it out.
      const land = { type: 'FeatureCollection' as const, features: countries.features.filter((f) => f.properties.name !== 'Antarctica') };
      const { width, height } = stage;
      const { context } = stage.canvas();
      const family = [
        ['geoConicConformal', d3.geoConicConformal()],
        ['geoConicEqualArea', d3.geoConicEqualArea()],
        ['geoConicEquidistant', d3.geoConicEquidistant()],
        ['geoAlbers', d3.geoAlbers()],
      ] as const;
      const cols = stage.preview ? 1 : 2;
      const rows = Math.ceil(family.length / cols);
      const cw = width / cols, ch = height / rows;
      let p0 = 20, p1 = 50, centre = 10;
      const grat = d3.geoGraticule().extent([[-180, -45], [180, 85]]).step([10, 10]);
      const graticule = grat();

      function draw(only?: number): void {
        context.clearRect(0, 0, width, height);
        family.forEach(([name, p], i) => {
          if (only !== undefined && i !== only) return;
          const x = only !== undefined ? 0 : (i % cols) * cw, y = only !== undefined ? 0 : Math.floor(i / cols) * ch;
          const w = only !== undefined ? width : cw, h = only !== undefined ? height : ch;
          p.parallels([p0, p1]).rotate([-centre, 0]);
          // Fit to a mid-latitude band so the cone is the subject, not the empty rest of the globe.
          p.fitExtent([[x + 6, y + 18], [x + w - 6, y + h - 6]], { type: 'Polygon', coordinates: [[[-100 + centre, 10], [-100 + centre, 80], [100 + centre, 80], [100 + centre, 10], [-100 + centre, 10]]] });
          context.save();
          context.beginPath(), context.rect(x, y, w, h), context.clip();
          const path = d3.geoPath(p, context);
          context.beginPath(), path(grat.outline()), (context.fillStyle = mapColors.sea), context.fill();
          context.beginPath();
          path(graticule);
          context.strokeStyle = mapColors.grid;
          context.lineWidth = 0.6;
          context.stroke();
          context.beginPath(), path(land), (context.fillStyle = mapColors.land), context.fill();
          context.restore();
          context.fillStyle = '#e8eef7';
          context.font = '11px ui-monospace, monospace';
          context.fillText(`${name}  parallels([${p0.toFixed(0)}, ${p1.toFixed(0)}])`, x + 8, y + 13);
          context.strokeStyle = '#233044';
          context.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
        });
      }
      draw();
      if (stage.bar) {
        slider(stage.bar, 'parallel 1', [-60, 80, 1], p0, (v) => ((p0 = v), draw()));
        slider(stage.bar, 'parallel 2', [-60, 80, 1], p1, (v) => ((p1 = v), draw()));
        slider(stage.bar, 'central meridian', [-120, 120, 1], centre, (v) => ((centre = v), draw()));
      } else {
        stage.own(d3.timer((ms) => {
          p0 = 10 + 20 * Math.sin(ms / 1200);
          p1 = 55 + 15 * Math.sin(ms / 1700);
          draw(Math.floor(ms / 2400) % family.length);
        }));
      }
    },
    { height: 520 },
  );

export default mount;
