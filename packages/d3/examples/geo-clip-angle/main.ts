// A stereographic map whose clipAngle grows from a cap to almost the whole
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
      const { land } = await world();
      const { width, height } = stage;
      const { context } = stage.canvas();
      const projection = d3.geoStereographic().rotate([-10, -50]).translate([width / 2, height / 2]);
      const path = d3.geoPath(projection, context);
      const graticule = d3.geoGraticule10();
      let angle = 60;
      const R = Math.min(width, height) / 2 - 10;

      function draw(): void {
        // A stereographic cap of angle θ has radius scale · tan(θ/2): the scale holds the cap to the box.
        projection.clipAngle(angle).scale(R / Math.tan((angle * Math.PI) / 360));
        context.clearRect(0, 0, width, height);
        context.beginPath(), path({ type: 'Sphere' }), (context.fillStyle = mapColors.sea), context.fill();
        context.beginPath();
        path(graticule);
        context.strokeStyle = mapColors.grid;
        context.lineWidth = 0.6;
        context.stroke();
        context.beginPath(), path(land), (context.fillStyle = mapColors.land), context.fill();
        context.beginPath();
        path({ type: 'Sphere' });
        context.strokeStyle = mapColors.accent;
        context.lineWidth = 1.5;
        context.stroke();
        context.fillStyle = '#fff';
        context.font = `${stage.preview ? 10 : 13}px ui-monospace, monospace`;
        context.fillText(`geoStereographic().clipAngle(${angle.toFixed(0)})`, 8, 16);
      }
      draw();
      if (stage.bar) slider(stage.bar, 'clipAngle', [5, 170, 1], angle, (v) => ((angle = v), draw()));
      else stage.own(d3.timer((ms) => {
        angle = 95 + 65 * Math.sin(ms / 1300);
        angle = Math.max(20, angle);
        draw();
      }));
    },
    { height: 460 },
  );

export default mount;
