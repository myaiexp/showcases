// The same probe with a small and a large halfExtents
import { createFindNearestPolyResult, DEFAULT_QUERY_FILTER, findNearestPoly, type Vec3 } from 'navcat';
import { generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { CYAN, dot, marker, ORANGE, PINK } from '../../shared/draw.ts';
import { courtyard } from '../../shared/levels.ts';
import { navOptions } from '../../shared/options.ts';
import { boxFrame, wander } from '../../shared/q-props.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 25, 18],
    hint: 'The probe floats 1.5 above the floor and drifts. A box turns red when it holds no polygon.',
  });
  const level = courtyard();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions());
  stage.show(createNavMeshHelper(navMesh));

  let small = 0.4;
  let large = 2.5;
  const probe = stage.add(marker(PINK, 0.16));
  let frames = stage.add(boxFrame([0, 0, 0], [0, 0, 0]));
  let hits = stage.add(dot([0, 0, 0], CYAN, 0.1));
  let bigHit = stage.add(dot([0, 0, 0], CYAN, 0.1));
  const nearest = createFindNearestPolyResult();
  const smallResult = createFindNearestPolyResult();
  const centre: Vec3 = [0, 1.5, 0];

  stage.tick((_dt, t) => {
    const [x, z] = wander(t, 9.2, 9.2, 4, 0.3);
    centre[0] = x;
    centre[2] = z;
    probe.position.set(x, centre[1] - 0.66, z);
    // The only difference between the two queries is the box.
    findNearestPoly(smallResult, navMesh, centre, [small, small, small], DEFAULT_QUERY_FILTER);
    findNearestPoly(nearest, navMesh, centre, [large, large, large], DEFAULT_QUERY_FILTER);
    stage.drop(frames);
    stage.drop(hits);
    frames = stage.add(boxFrame(centre, [small, small, small], smallResult.success ? ORANGE : 0xff3b3b));
    frames.add(boxFrame([0, 0, 0], [large, large, large], nearest.success ? CYAN : 0xff3b3b));
    stage.drop(bigHit);
    hits = stage.add(dot(smallResult.position, ORANGE, 0.12));
    hits.visible = smallResult.success;
    bigHit = stage.add(dot(nearest.position, CYAN, 0.1));
    bigHit.visible = nearest.success;
    stage.say(`small box (${small}): ${smallResult.success ? 'found' : 'nothing'}   |   large box (${large}): ${nearest.success ? 'found' : 'nothing'}`);
  });
  if (!stage.preview) {
    stage.slider('small half extent', { min: 0.1, max: 1.5, step: 0.1, value: small, onInput: (v) => (small = v) });
    stage.slider('large half extent', { min: 1, max: 5, step: 0.5, value: large, onInput: (v) => (large = v) });
  }
  return stage.dispose;
};

export default mount;
