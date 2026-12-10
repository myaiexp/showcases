// detailSampleMaxErrorVoxels changed live, the navmesh regenerated
import { generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, type DebugObject, getPositionsAndIndices } from 'navcat/three';
import type { Object3D } from 'three';
import type { Mount } from '@/types.ts';
import { detailTriangleCount, detailEdges, polyCount } from '../../shared/g-props.ts';
import { terrain } from '../../shared/levels-extra.ts';
import { navOptions } from '../../shared/options.ts';
import { createStage } from '../../shared/stage.ts';

// The values the card cycles through; the full view's slider covers the same range.
const VALUES = [8, 4, 2, 1, 0.5];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 22.2, 20.1],
    target: [0, 1, 0],
    spin: 0.04,
    hint: "Drag the slider: every change regenerates the navmesh from the level's triangles.",
  });
  const level = terrain();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);

  const knob = 'detailSampleMaxErrorVoxels';
  let helper: DebugObject | null = null;
  let outline: Object3D | null = null;
  const regenerate = (value: number): void => {
    // Everything but the one knob keeps the README's quick-start value.
    const options = navOptions({ cellSize: 0.25, detailSampleDistanceVoxels: 4, detailSampleMaxErrorVoxels: value });
    const { navMesh } = generateSoloNavMesh({ positions, indices }, options);

    stage.drop(helper);
    stage.drop(outline);
    helper = stage.show(createNavMeshHelper(navMesh));
    outline = stage.add(detailEdges(navMesh));
    stage.say(`${knob} ${value}: ${polyCount(navMesh)} polygons, ${detailTriangleCount(navMesh)} detail triangles`);
  };

  regenerate(VALUES[0]!);
  const slider = stage.slider(knob, {
    min: 0.25,
    max: 8,
    step: 0.25,
    value: VALUES[0]!,
    onInput: regenerate,
  });
  if (!slider) stage.every(1800, (i) => regenerate(VALUES[i % VALUES.length]!));
  return stage.dispose;
};

export default mount;
