// getPositionsAndIndices applies world transforms: gate and crate
import { generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, type DebugObject, getPositionsAndIndices } from 'navcat/three';
import * as THREE from 'three';
import type { Mount } from '@/types.ts';
import { polyCount, polyEdges } from '../../shared/g-props.ts';
import { block, slab } from '../../shared/levels.ts';
import { navOptions } from '../../shared/options.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 20.1, 13],
    spin: 0,
    hint: 'The gate is a child of a pivot group and the box is scaled: neither geometry changes, only their transforms.',
  });

  const floor = slab(20, 14);
  // A gate: a wall mesh that is a child of a pivot at its hinge. Rotating the pivot swings the wall.
  const pivot = new THREE.Group();
  pivot.position.set(-3, 0, 0);
  const gate = block(6, 1.4, 0.5, 3, 0, 0);
  pivot.add(gate);
  // A crate scaled along x and z by its own scale vector.
  const crate = block(2, 1.4, 2, 6, 0, -3.5);
  stage.add(floor);
  stage.add(pivot);
  stage.add(crate);

  let helper: DebugObject | null = null;
  let outline: THREE.Object3D | null = null;
  const regenerate = (degrees: number, scale: number): void => {
    pivot.rotation.y = (degrees * Math.PI) / 180;
    crate.scale.set(scale, 1, scale);
    // getPositionsAndIndices refreshes each mesh's world matrix and bakes it into the positions.
    pivot.updateMatrixWorld(true);
    const [positions, indices] = getPositionsAndIndices([floor, gate, crate]);
    const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions({ cellSize: 0.2 }));
    stage.drop(helper);
    stage.drop(outline);
    helper = stage.show(createNavMeshHelper(navMesh));
    outline = stage.add(polyEdges(navMesh));
    stage.say(`gate swung ${degrees.toFixed(0)} degrees, crate scaled x${scale.toFixed(1)}: ${polyCount(navMesh)} polygons`);
  };

  let degrees = 0;
  let scale = 1;
  regenerate(degrees, scale);
  const slider = stage.slider('gate angle', { min: 0, max: 180, step: 5, value: 0, format: (v) => `${v} deg`, onInput: (v) => regenerate((degrees = v), scale) });
  stage.slider('crate scale', { min: 0.5, max: 3, step: 0.1, value: 1, format: (v) => `x${v.toFixed(1)}`, onInput: (v) => regenerate(degrees, (scale = v)) });
  if (!slider) stage.every(350, (i) => regenerate((i * 12) % 180, 1 + 0.9 * Math.abs(Math.sin(i * 0.12))));
  return stage.dispose;
};

export default mount;
