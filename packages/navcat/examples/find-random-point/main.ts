// findRandomPoint: hundreds of samples over the navmesh
import * as THREE from 'three';
import { DEFAULT_QUERY_FILTER, findRandomPoint } from 'navcat';
import { generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { plaza } from '../../shared/levels.ts';
import { navOptions } from '../../shared/options.ts';
import { mulberry32 } from '../../shared/random.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 31, 21],
    hint: 'Samples are drawn with findRandomPoint; the slider sets how many. They fall only on walkable ground.',
  });
  const level = plaza();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions());
  stage.show(createNavMeshHelper(navMesh));

  const MAX = 1000;
  let total = stage.preview ? 300 : 400;
  const cloud = stage.add(
    new THREE.InstancedMesh(new THREE.SphereGeometry(0.1, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffd23d }), MAX),
  );
  cloud.count = 0;
  const matrix = new THREE.Matrix4();

  // Reservoir sampling over the polygons: every call returns one point and the polygon it is on.
  let rand = mulberry32(3);
  const sample = (): void => {
    cloud.count = 0;
    for (let i = 0; i < total; i++) {
      const result = findRandomPoint(navMesh, DEFAULT_QUERY_FILTER, rand);
      if (!result.success) continue;
      matrix.setPosition(result.position[0], result.position[1] + 0.1, result.position[2]);
      cloud.setMatrixAt(cloud.count++, matrix);
    }
    cloud.instanceMatrix.needsUpdate = true;
    stage.say(`${cloud.count} calls to findRandomPoint`);
  };
  sample();

  let seed = 3;
  const resample = (): void => {
    rand = mulberry32(++seed);
    sample();
  };
  if (stage.preview) stage.every(2500, resample);
  else {
    stage.slider('samples', { min: 50, max: MAX, step: 50, value: total, onInput: (v) => ((total = v), sample()) });
    stage.button('Resample', resample);
  }
  return stage.dispose;
};

export default mount;
