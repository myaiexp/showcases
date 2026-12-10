// cellHeight changed live, the navmesh regenerated
import { generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, type DebugObject, getPositionsAndIndices } from 'navcat/three';
import type { Object3D } from 'three';
import type { Mount } from '@/types.ts';
import { polyEdges, polyCount } from '../../shared/g-props.ts';
import { steps } from '../../shared/levels-test.ts';
import { navOptions } from '../../shared/options.ts';
import { createStage } from '../../shared/stage.ts';

// The values the card cycles through; the full view's slider covers the same range.
const VALUES = [0.1, 0.25, 0.4, 0.6, 0.8];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 16.4, 16.7],
    target: [0, 0.4, -1],
    spin: 0.04,
    hint: "Drag the slider: every change regenerates the navmesh from the level's triangles.",
  });
  const level = steps();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);

  const knob = 'cellHeight';
  let helper: DebugObject | null = null;
  let outline: Object3D | null = null;
  const regenerate = (value: number): void => {
    // Everything but the one knob keeps the README's quick-start value.
    const options = navOptions({ cellHeight: value });
    const { navMesh } = generateSoloNavMesh({ positions, indices }, options);

    stage.drop(helper);
    stage.drop(outline);
    helper = stage.show(createNavMeshHelper(navMesh));
    outline = stage.add(polyEdges(navMesh));
    stage.say(`${knob} ${value}: ${polyCount(navMesh)} polygons`);
  };

  regenerate(VALUES[0]!);
  const slider = stage.slider(knob, {
    min: 0.1,
    max: 0.8,
    step: 0.05,
    value: VALUES[0]!,
    onInput: regenerate,
  });
  if (!slider) stage.every(1800, (i) => regenerate(VALUES[i % VALUES.length]!));
  return stage.dispose;
};

export default mount;
