// findRandomPointAroundCircle: samples stay within reach of a centre
import * as THREE from 'three';
import {
  createFindNearestPolyResult,
  DEFAULT_QUERY_FILTER,
  findNearestPoly,
  findRandomPointAroundCircle,
  type Vec3,
} from 'navcat';
import { generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { CYAN, marker, ring } from '../../shared/draw.ts';
import { courtyard } from '../../shared/levels.ts';
import { navOptions } from '../../shared/options.ts';
import { wander } from '../../shared/q-props.ts';
import { mulberry32 } from '../../shared/random.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 25, 18],
    hint: 'Move the pointer: samples scatter inside the cyan circle on the same side of any wall.',
  });
  const level = courtyard();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions());
  stage.show(createNavMeshHelper(navMesh));

  let radius = 4;
  const pin = stage.add(marker(CYAN));
  const circle = stage.add(ring(1, CYAN, 0.03));
  circle.position.y = 0.1;
  const MAX = 150;
  const cloud = stage.add(
    new THREE.InstancedMesh(new THREE.SphereGeometry(0.1, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffd23d }), MAX),
  );
  const matrix = new THREE.Matrix4();
  const rand = mulberry32(12);
  const mouse: Vec3 = [-5, 0, 5];
  const nearest = createFindNearestPolyResult();

  stage.tick((_dt, t) => {
    const [x, z] = stage.preview ? wander(t, 8.5, 8.5, 1, 0.3) : [mouse[0], mouse[2]];
    findNearestPoly(nearest, navMesh, [x, 0, z], [1, 2, 1], DEFAULT_QUERY_FILTER);
    cloud.count = 0;
    if (!nearest.success) return;
    pin.position.set(...nearest.position);
    circle.position.set(nearest.position[0], nearest.position[1] + 0.1, nearest.position[2]);
    circle.scale.setScalar(radius);
    // The search starts on the polygon under the centre and spreads only through connected polygons.
    for (let i = 0; i < MAX; i++) {
      const r = findRandomPointAroundCircle(navMesh, nearest.nodeRef, nearest.position, radius, DEFAULT_QUERY_FILTER, rand);
      if (!r.success) continue;
      matrix.setPosition(r.position[0], r.position[1] + 0.1, r.position[2]);
      cloud.setMatrixAt(cloud.count++, matrix);
    }
    cloud.instanceMatrix.needsUpdate = true;
    stage.say(`${cloud.count} samples within ${radius} of the centre`);
  });
  if (!stage.preview) {
    stage.hover(level.meshes, (p) => {
      mouse[0] = p[0];
      mouse[2] = p[2];
    });
    stage.slider('radius', { min: 1, max: 9, step: 0.5, value: radius, onInput: (v) => (radius = v) });
  }
  return stage.dispose;
};

export default mount;
