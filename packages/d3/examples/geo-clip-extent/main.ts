// The whole world drawn faintly, and what projection.clipExtent lets through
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
      // Two projections with the same placement: one unclipped for the ghost world, one with the window.
      const place = (p: d3.GeoProjection): d3.GeoProjection => p.fitExtent([[2, 2], [width - 2, height - 2]], { type: 'Polygon', coordinates: [[[-180, -58], [-180, 80], [180, 80], [180, -58], [-180, -58]]] });
      const ghost = place(d3.geoMercator().clipExtent(null));
      const clipped = place(d3.geoMercator().clipExtent(null));
      const ghostPath = d3.geoPath(ghost, context), clipPath = d3.geoPath(clipped, context);
      let box = { x: width * 0.3, y: height * 0.2, w: width * 0.4, h: height * 0.5 };

      function draw(): void {
        clipped.clipExtent([[box.x, box.y], [box.x + box.w, box.y + box.h]]);
        context.clearRect(0, 0, width, height);
        context.beginPath(), ghostPath(countries), (context.fillStyle = '#1b2a3b'), context.fill();
        context.fillStyle = mapColors.sea;
        context.fillRect(box.x, box.y, box.w, box.h);
        context.beginPath(), clipPath(d3.geoGraticule10()), (context.strokeStyle = mapColors.grid), context.stroke();
        context.beginPath(), clipPath(countries), (context.fillStyle = mapColors.land), context.fill();
        context.strokeStyle = mapColors.accent;
        context.lineWidth = 1.5;
        context.strokeRect(box.x, box.y, box.w, box.h);
        context.fillStyle = '#fff';
        context.font = `${stage.preview ? 10 : 13}px ui-monospace, monospace`;
        context.fillText(`clipExtent([[${box.x.toFixed(0)}, ${box.y.toFixed(0)}], [${(box.x + box.w).toFixed(0)}, ${(box.y + box.h).toFixed(0)}]])`, 8, height - 8);
      }
      draw();
      if (stage.bar) {
        slider(stage.bar, 'x', [0, width - 40, 1], box.x, (v) => ((box.x = v), draw()));
        slider(stage.bar, 'y', [0, height - 40, 1], box.y, (v) => ((box.y = v), draw()));
        slider(stage.bar, 'width', [40, width, 1], box.w, (v) => ((box.w = v), draw()));
        slider(stage.bar, 'height', [40, height, 1], box.h, (v) => ((box.h = v), draw()));
      } else {
        stage.own(d3.timer((ms) => ((box = { x: width * (0.35 + 0.25 * Math.sin(ms / 1600)) - width * 0.15, y: height * (0.3 + 0.12 * Math.sin(ms / 1100)), w: width * 0.3, h: height * 0.4 }), draw())));
      }
    },
    { height: 440 },
  );

export default mount;
