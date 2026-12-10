// Winding order decides what is floor: clockwise triangles face down and never walk
import * as THREE from 'three';
import { markWalkableTriangles } from 'navcat';
import { generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, createTriangleAreaIdsHelper, type DebugObject } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { clay, FLOOR } from '../../shared/levels.ts';
import { navOptions } from '../../shared/options.ts';
import { createStage } from '../../shared/stage.ts';

/** Two 5×6 floor slabs side by side; the right one's triangles wound `rightClockwise` or not. */
function slabs(rightClockwise: boolean): { positions: number[]; indices: number[] } {
  const positions = [
    // left slab, x -6..-1
    -6, 0, -3, -1, 0, -3, -1, 0, 3, -6, 0, 3,
    // right slab, x 1..6
    1, 0, -3, 6, 0, -3, 6, 0, 3, 1, 0, 3,
  ];
  const ccw = [0, 2, 1, 0, 3, 2]; // counter-clockwise seen from above: the normal points up
  const cw = [0, 1, 2, 0, 2, 3]; // the same corners clockwise: the normal points down
  const indices = [...ccw, ...(rightClockwise ? cw : ccw).map((i) => i + 4)];
  return { positions, indices };
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 9, 10], spin: 0 });
  let drawn: (DebugObject | THREE.Object3D)[] = [];
  let clockwise = true;

  const build = (): void => {
    for (const d of drawn) stage.drop(d);
    const { positions, indices } = slabs(clockwise);
    // the slabs themselves, double-sided so a down-facing one still shows
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setIndex(indices);
    const material = clay(FLOOR);
    material.side = THREE.DoubleSide;
    const mesh = stage.add(new THREE.Mesh(geometry, material));

    // markWalkableTriangles tests each triangle's normal against the slope limit
    const triAreaIds = new Uint8Array(indices.length / 3);
    markWalkableTriangles(positions, indices, triAreaIds, 45);
    const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions());
    drawn = [
      mesh,
      stage.show(createTriangleAreaIdsHelper({ positions, indices }, triAreaIds)),
      stage.show(createNavMeshHelper(navMesh)),
    ];
    stage.say(
      `right slab wound ${clockwise ? 'clockwise: its normal points down, so it is never walkable' : 'counter-clockwise: walkable, like the left'}`,
    );
  };
  build();
  stage.every(2500, () => {
    clockwise = !clockwise;
    build();
  });
  return stage.dispose;
};

export default mount;
