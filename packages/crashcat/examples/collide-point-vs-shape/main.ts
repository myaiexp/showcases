// Collide Point vs Shape: a grid of points tested against one rotating shape
// no world needed
import {
  collidePointVsShape,
  convexHull,
  createAnyCollidePointCollector,
  createDefaultCollidePointSettings,
  EMPTY_SUB_SHAPE_ID,
  registerAll,
} from 'crashcat';
import { quat } from 'mathcat';
import * as THREE from 'three';
import type { Mount } from '@/types.ts';
import { ghost } from '../../shared/marks.ts';
import { createStage } from '../../shared/stage.ts';

registerAll();

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 2, 5.5], target: [0, 0, 0], spin: 0.2 });

  const gem = convexHull.create({
    positions: [0, 1.4, 0, 1, 0.3, 0, -1, 0.3, 0, 0, 0.3, 1, 0, 0.3, -1, 0.7, 0.3, 0.7, -0.7, 0.3, 0.7, 0.7, 0.3, -0.7, -0.7, 0.3, -0.7, 0, -1.3, 0],
  });
  const mesh = ghost(stage, gem, 0x6c8cff, 0.25);

  // A grid of sample points, drawn as THREE.Points with one colour per point.
  const n = stage.preview ? 9 : 13;
  const positions = new Float32Array(n * n * n * 3);
  const colours = new Float32Array(n * n * n * 3);
  let k = 0;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      for (let l = 0; l < n; l++) {
        positions.set([(i / (n - 1) - 0.5) * 3.4, (j / (n - 1) - 0.5) * 3.4, (l / (n - 1) - 0.5) * 3.4], k * 3);
        k++;
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colours, 3));
  stage.add(new THREE.Points(geometry, new THREE.PointsMaterial({ size: 0.12, vertexColors: true })));

  const collector = createAnyCollidePointCollector();
  const pointSettings = createDefaultCollidePointSettings();
  stage.tick((dt, t) => {
    const rotation = quat.setAxisAngle(quat.create(), [0.3, 0.9, 0.3], 0.6 * t);
    mesh.quaternion.set(...rotation);
    let inside = 0;
    for (let p = 0; p < n * n * n; p++) {
      collector.reset();
      collidePointVsShape(
        collector, pointSettings,
        positions[p * 3]!, positions[p * 3 + 1]!, positions[p * 3 + 2]!,
        gem, EMPTY_SUB_SHAPE_ID, 0, 0, 0, 0, rotation[0], rotation[1], rotation[2], rotation[3], 1, 1, 1,
      );
      const hit = collector.hit !== null;
      if (hit) inside++;
      colours.set(hit ? [1, 0.88, 0.4] : [0.3, 0.34, 0.42], p * 3);
    }
    geometry.getAttribute('color').needsUpdate = true;
    stage.say(`${inside} of ${n * n * n} points inside`);
  });
  return stage.dispose;
};

export default mount;
