// queryPolygons: a moving box selects every polygon it overlaps
import { DEFAULT_QUERY_FILTER, queryPolygons, type Box3, type NodeRef } from 'navcat';
import { generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, createNavMeshPolyHelper, getPositionsAndIndices } from 'navcat/three';
import type { DebugObject } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { courtyard } from '../../shared/levels.ts';
import { navOptions } from '../../shared/options.ts';
import { boxFrame, wander } from '../../shared/q-props.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 25, 18],
    hint: 'Move the pointer to move the box. Every polygon it overlaps is lit; the slider sets its size.',
  });
  const level = courtyard();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions());
  stage.show(createNavMeshHelper(navMesh));

  let half = 2;
  const centre = { x: 3, z: 3 };
  let frame = stage.add(boxFrame([0, 0, 0], [0, 0, 0]));
  let lit: DebugObject[] = [];
  let key = '';

  stage.tick((_dt, t) => {
    if (stage.preview) {
      const [x, z] = wander(t, 8, 8, 2, 0.35);
      centre.x = x;
      centre.z = z;
    }
    // a Box3 is [minX, minY, minZ, maxX, maxY, maxZ]
    const bounds: Box3 = [centre.x - half, -1, centre.z - half, centre.x + half, 3, centre.z + half];
    stage.drop(frame);
    frame = stage.add(boxFrame([centre.x, 1, centre.z], [half, 2, half], 0xffd23d));
    const refs: NodeRef[] = queryPolygons(navMesh, bounds, DEFAULT_QUERY_FILTER);
    const next = refs.join(',');
    if (next === key) return;
    key = next;
    for (const h of lit) stage.drop(h);
    lit = refs.slice(0, 60).map((ref) => stage.show(createNavMeshPolyHelper(navMesh, ref, [1, 0.8, 0.2])));
    stage.say(`queryPolygons: ${refs.length} polygons overlap the box`);
  });
  if (!stage.preview) {
    stage.hover(level.meshes, (p) => {
      centre.x = p[0];
      centre.z = p[2];
    });
    stage.slider('box half size', { min: 0.5, max: 5, step: 0.5, value: half, onInput: (v) => {
      half = v;
      key = '';
    } });
  }
  return stage.dispose;
};

export default mount;
