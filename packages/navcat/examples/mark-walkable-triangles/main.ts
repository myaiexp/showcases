// markWalkableTriangles: slope decides which triangles are walkable
import type { Mount } from '@/types.ts';
import { BuildContext, markWalkableTriangles } from 'navcat';
import { createTriangleAreaIdsHelper, type DebugObject, getPositionsAndIndices } from 'navcat/three';
import { courtyard } from '../../shared/levels.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 29.5, 21.2], spin: 0.08 });
  const level = courtyard();
  stage.add(level.group);

  // 0. the input: flat position and index arrays pulled out of the three.js meshes
  const [positions, indices] = getPositionsAndIndices(level.meshes);

  // generation settings


  let shown: DebugObject | null = null;
  const build = (walkableSlopeAngleDegrees: number): void => {
    // the build context collects the logs and timings of every step
    const buildContext = BuildContext.create();

    // 1. mark the walkable triangles (slope check), one area id per triangle
    const triAreaIds = new Uint8Array(indices.length / 3).fill(0);
    markWalkableTriangles(positions, indices, triAreaIds, walkableSlopeAngleDegrees);

    stage.drop(shown);
    shown = stage.show(createTriangleAreaIdsHelper({ positions, indices }, triAreaIds));
    stage.say(`${triAreaIds.filter(Boolean).length} of ${triAreaIds.length} triangles walkable at ${walkableSlopeAngleDegrees} degrees`);
  };

  const VALUES = [15, 30, 45, 60, 75];
  build(VALUES[0]!);
  const slider = stage.slider('walkableSlopeAngleDegrees', { min: 5, max: 85, step: 5, value: VALUES[0]!, onInput: build });
  if (!slider) stage.every(1800, (i) => build(VALUES[i % VALUES.length]!));
  return stage.dispose;
};

export default mount;
