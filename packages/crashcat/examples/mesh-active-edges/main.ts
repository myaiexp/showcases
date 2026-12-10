// Spheres cross a flat mesh with the default active edges and with every edge active
import { box, MotionType, rigidBody, sphere, triangleMesh, updateWorld } from 'crashcat';
import { quat } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

/** A flat strip of nx x nz cells of `cell` metres, two triangles per cell, centred on the origin. */
function flatStrip(nx: number, nz: number, cell: number): { positions: number[]; indices: number[] } {
  const positions: number[] = [];
  const indices: number[] = [];
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) positions.push((i - nx / 2) * cell, 0, (j - nz / 2) * cell);
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) {
      const a = j * (nx + 1) + i;
      indices.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2);
    }
  }
  return { positions, indices };
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 6, 7], target: [0, 0, 0], spin: 0 });
  const { world, MOVING, STATIC } = quickWorld();

  const lanes = [
    { z: -1.6, cos: undefined, color: 0x7bd88f, label: 'default (cos 5°)' },
    { z: 1.6, cos: -1, color: 0xff6b6b, label: '-1: every edge active' },
  ];
  const grid = flatStrip(24, 4, 0.5);
  for (const lane of lanes) {
    // activeEdgeCosThresholdAngle: edges flatter than this are inactive and cannot be hit by
    // a sphere sliding over the seam between two coplanar triangles. -1 makes every edge active.
    const mesh = triangleMesh.create({ ...grid, activeEdgeCosThresholdAngle: lane.cos });
    const body = rigidBody.create(world, {
      shape: mesh,
      motionType: MotionType.STATIC,
      objectLayer: STATIC,
      position: [0, 0, lane.z],
      friction: 0,
    });
    stage.view(world, body, { color: 0xc7cbd4 });
  }
  // A low rail between the lanes.
  const divider = rigidBody.create(world, {
    shape: box.create({ halfExtents: [6, 0.1, 0.04] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, 0.1, 0],
  });
  stage.view(world, divider, { color: 0x55596a });

  const ids = lanes.map((lane) => {
    const b = rigidBody.create(world, {
      shape: sphere.create({ radius: 0.3 }),
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [-5.5, 0.3, lane.z + 0.013],
      friction: 0,
      linearDamping: 0,
    });
    stage.view(world, b, { color: lane.color });
    return b.id;
  });

  const go = (): void =>
    ids.forEach((id, i) => {
      const b = rigidBody.get(world, id)!;
      rigidBody.setTransform(world, b, [-5.5, 0.3, lanes[i]!.z + 0.013], quat.create(), true);
      rigidBody.setLinearVelocity(world, b, [8, 0, 0]);
      rigidBody.setAngularVelocity(world, b, [0, 0, 0]);
    });
  go();
  stage.every(2600, go);

  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    const v = ids.map((id) => rigidBody.get(world, id)!.motionProperties.linearVelocity[0].toFixed(1));
    stage.say(stage.preview ? `speed ${v[0]} vs ${v[1]} m/s` : `launched at 8 m/s; now ${v[0]} m/s on the default mesh, ${v[1]} m/s with every edge active`);
  });
  return stage.dispose;
};

export default mount;
