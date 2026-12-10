// generateSoloNavMesh in one call, plus its stage timings
import { generateSoloNavMesh, type SoloNavMeshOptions } from 'navcat/blocks';
import { createNavMeshHelper, type DebugObject, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { courtyard } from '../../shared/levels.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 28.3, 20.1],
    spin: 0.08,
    hint: 'Regenerate to time the build again; the readout lists every stage the build context recorded.',
  });
  const level = courtyard();
  stage.add(level.group);

  // The input: flat position and index arrays pulled out of the three.js meshes.
  const [positions, indices] = getPositionsAndIndices(level.meshes);

  // Every option written out, the README's quick-start values for a 1 m humanoid.
  const cellSize = 0.15;
  const cellHeight = 0.25;
  const walkableRadiusWorld = 0.3;
  const walkableClimbWorld = 0.5;
  const walkableHeightWorld = 2.0;
  const detailSampleDistanceVoxels = 6;
  const options: SoloNavMeshOptions = {
    cellSize,
    cellHeight,
    walkableRadiusWorld,
    walkableRadiusVoxels: Math.ceil(walkableRadiusWorld / cellSize),
    walkableClimbWorld,
    walkableClimbVoxels: Math.ceil(walkableClimbWorld / cellHeight),
    walkableHeightWorld,
    walkableHeightVoxels: Math.ceil(walkableHeightWorld / cellHeight),
    walkableSlopeAngleDegrees: 45,
    borderSize: 0,
    minRegionArea: 8,
    mergeRegionArea: 20,
    maxSimplificationError: 1.3,
    maxEdgeLength: 12,
    maxVerticesPerPoly: 5,
    detailSampleDistance: cellSize * detailSampleDistanceVoxels,
    detailSampleMaxError: cellHeight * 1,
  };

  let helper: DebugObject | null = null;
  const generate = (): void => {
    // One call: the navmesh, plus the intermediates every stage left behind.
    const { navMesh, intermediates } = generateSoloNavMesh({ positions, indices }, options);
    stage.drop(helper);
    helper = stage.show(createNavMeshHelper(navMesh));

    const times = intermediates.buildContext.times;
    const total = times.find((t) => t.name === 'navmesh generation')?.duration ?? 0;
    const slowest = times.filter((t) => t.name !== 'navmesh generation').sort((a, b) => b.duration - a.duration)[0];
    if (stage.preview) {
      stage.say(`navmesh in ${total.toFixed(0)} ms, slowest: ${slowest?.name}`);
    } else {
      stage.say(times.map((t) => `${t.name.padEnd(46)}${t.duration.toFixed(1).padStart(7)} ms`).join('\n'));
    }
  };
  generate();
  stage.button('Regenerate', generate);
  return stage.dispose;
};

export default mount;
