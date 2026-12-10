// Angular sector: three points, an angle label at the middle vertex and a filled surface
import { Vector3 } from 'three';
import Instance from '@giro3d/giro3d/core/Instance.js';
import Shape, { angleFormatter } from '@giro3d/giro3d/entities/Shape.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, heightAt } from '../../shared/terrain.ts';
import { SPOT, addValleyMap, spotView } from '../../shared/b-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  addValleyMap(instance, ctx.preview);

  const z = heightAt(SPOT.x, SPOT.y) + 3;
  const centre = new Vector3(SPOT.x, SPOT.y, z);
  const arm = (deg: number, r = 220): Vector3 =>
    new Vector3(SPOT.x + Math.cos((deg * Math.PI) / 180) * r, SPOT.y + Math.sin((deg * Math.PI) / 180) * r, z);
  // angleFormatter prints the angle at each vertex (acute angles only).
  const shape = new Shape({
    color: '#f72585',
    showVertices: true,
    showVertexLabels: true,
    showSurface: true,
    surfaceOpacity: 0.35,
    vertexLabelFormatter: angleFormatter,
    showSegmentLabels: true,
  });
  instance.add(shape);

  const spread = (deg: number): void => {
    // The middle point of the three is the corner of the angle.
    shape.setPoints([arm(20), centre, arm(20 + deg)]);
    instance.notifyChange(shape);
  };
  spread(60);
  stage.orbit(instance, spotView(z, 1.1));
  stage.slider('Opening (°)', { min: 10, max: 170, step: 1, value: 60, onInput: spread });
  if (ctx.preview) stage.tick(instance, (_dt, t) => spread(70 + 55 * Math.sin(t * 0.9)));
  stage.say('Shape + angleFormatter: the label at the corner is the angle between its two segments');
  return stage.dispose;
};

export default mount;
