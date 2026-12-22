// A graticule with adjustable step and extent, drawn on a turning globe
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { mapColors } from '../../shared/a-geo-data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const { context } = stage.canvas();
      const projection = d3.geoOrthographic().rotate([0, -25]).fitExtent([[6, 22], [width - 6, height - 6]], { type: 'Sphere' });
      const path = d3.geoPath(projection, context);
      let step = 15, lat0 = -90, lat1 = 90;

      function draw(ms: number): void {
        projection.rotate([ms / 40, -25]);
        const g = d3.geoGraticule().extent([[-180, lat0], [180, lat1]]).step([step, step]).stepMajor([90, 360]);
        context.clearRect(0, 0, width, height);
        context.beginPath(), path({ type: 'Sphere' }), (context.fillStyle = mapColors.sea), context.fill();
        // lines() is an array of LineStrings: colour the equator and the major meridians differently.
        for (const line of g.lines()) {
          const cs = line.coordinates;
          const isEquator = cs.every((c) => c[1] === 0);
          const isMajor = cs[0]![0] === cs.at(-1)![0] && Math.abs((cs[0]![1] ?? 0) - (cs.at(-1)![1] ?? 0)) > 100;
          context.beginPath(), path(line);
          context.strokeStyle = isEquator ? mapColors.hot : isMajor ? mapColors.accent : 'rgba(160,190,230,0.45)';
          context.lineWidth = isEquator || isMajor ? 1.4 : 0.7;
          context.stroke();
        }
        context.beginPath();
        path(g.outline());
        context.strokeStyle = mapColors.line;
        context.lineWidth = 1.5;
        context.stroke();
        context.fillStyle = '#e8eef7';
        context.font = `${stage.preview ? 10 : 13}px ui-monospace, monospace`;
        context.fillText(stage.preview ? `step ${step}° · lat ${lat0}…${lat1}` : `step([${step}, ${step}]) · extent lat [${lat0}, ${lat1}] · ${g.lines().length} lines`, 8, 15);
      }
      let ms0 = 0;
      stage.own(d3.timer((ms) => ((ms0 = ms), draw(ms))));
      if (stage.bar) {
        slider(stage.bar, 'step', [2, 45, 1], step, (v) => ((step = v), draw(ms0)));
        slider(stage.bar, 'min lat', [-90, 0, 1], lat0, (v) => ((lat0 = v), draw(ms0)));
        slider(stage.bar, 'max lat', [0, 90, 1], lat1, (v) => ((lat1 = v), draw(ms0)));
      } else {
        stage.every(1500, (i) => {
          step = [15, 30, 10, 5, 20][i % 5]!;
          lat0 = [-90, -60, -90, -30, -90][i % 5]!;
          lat1 = [90, 60, 90, 30, 90][i % 5]!;
        });
      }
    },
    { height: 460 },
  );

export default mount;
