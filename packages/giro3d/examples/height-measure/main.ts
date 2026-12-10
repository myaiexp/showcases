// Height measure: a vertical measure Shape between two points, with floor line, vertical label and slope
import { Vector3 } from 'three';
import Instance from '@giro3d/giro3d/core/Instance.js';
import Shape, { angleSegmentFormatter } from '@giro3d/giro3d/entities/Shape.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, heightAt } from '../../shared/terrain.ts';
import { SPOT, addValleyMap, spotView } from '../../shared/b-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  addValleyMap(instance, ctx.preview);

  const base = heightAt(SPOT.x, SPOT.y) + 2;
  const a = new Vector3(SPOT.x - 120, SPOT.y - 40, base);
  const b = new Vector3(SPOT.x + 120, SPOT.y + 60, base + 120);
  // The same setup as DrawTool.createVerticalMeasure: a right triangle with the floor at the lower point.
  const shape = new Shape({
    color: '#4cc9f0',
    showVertices: true,
    showFloorLine: true,
    showVerticalLines: true,
    showFloorVertices: true,
    showVerticalLineLabels: true,
    showSegmentLabels: true,
   
    segmentLabelFormatter: angleSegmentFormatter,
    verticalLineLabelFormatter: ({ vertexIndex, length, defaultFormatter, shape: s }) =>
      vertexIndex === 0 ? null : defaultFormatter({ vertexIndex, length, defaultFormatter, shape: s }),
  });
  instance.add(shape);
  shape.floorElevation = base;
  shape.setPoints([a, b]);
  shape.dashSize = 8; // dashes of the secondary lines (a property, not an option)

  const setHeight = (h: number): void => {
    shape.updatePoint(1, new Vector3(b.x, b.y, base + h));
    instance.notifyChange(shape);
  };
  stage.orbit(instance, spotView(base + 50, 1));
  stage.slider('Height (m)', { min: 10, max: 260, step: 5, value: 120, onInput: setHeight });
  if (ctx.preview) stage.tick(instance, (_dt, t) => setHeight(120 + 90 * Math.sin(t * 0.8)));
  stage.say('Shape with floorElevation, vertical line labels and angleSegmentFormatter');
  return stage.dispose;
};

export default mount;
