// Shapes pile up in a slot, limited to x and y translation and z rotation by dof()
import { box, capsule, cylinder, dof, MotionType, rigidBody, type Shape, sphere, updateWorld } from 'crashcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 4.5, 14], target: [0, 4, 0], spin: 0, hint: 'Each body is kicked along z when it spawns; it cannot leave the xy plane.' });
  const { world, MOVING, STATIC } = quickWorld();

  // A U-shaped slot in the xy plane; the walls are only 3 m deep so bodies could escape sideways in 3D.
  for (const [x, y, hx, hy] of [[0, -0.25, 4, 0.25], [-4.25, 3, 0.25, 3.25], [4.25, 3, 0.25, 3.25]] as const) {
    const wall = rigidBody.create(world, {
      shape: box.create({ halfExtents: [hx, hy, 1.5] }),
      motionType: MotionType.STATIC,
      objectLayer: STATIC,
      position: [x, y, 0],
    });
    stage.view(world, wall, { color: 0xc7cbd4 });
  }

  // translate x, translate y, translate z, rotate x, rotate y, rotate z
  const PLANE = dof(true, true, false, false, false, true);
  const shapes: Shape[] = [
    box.create({ halfExtents: [0.5, 0.5, 0.5] }),
    sphere.create({ radius: 0.5 }),
    capsule.create({ halfHeightOfCylinder: 0.35, radius: 0.35 }),
    cylinder.create({ halfHeight: 0.5, radius: 0.5 }),
  ];
  let n = 0;
  const ids: number[] = [];
  stage.every(stage.preview ? 380 : 450, () => {
    const body = rigidBody.create(world, {
      shape: shapes[n++ % shapes.length]!,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [(Math.random() - 0.5) * 5, 8.5, 0],
      allowedDegreesOfFreedom: PLANE,
      restitution: 0.2,
    });
    rigidBody.setLinearVelocity(world, body, [0, 0, (Math.random() - 0.5) * 8]);
    stage.view(world, body);
    ids.push(body.id);
    if (ids.length > 26) rigidBody.remove(world, rigidBody.get(world, ids.shift()!)!);
  });

  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    let maxZ = 0;
    for (const id of ids) maxZ = Math.max(maxZ, Math.abs(rigidBody.get(world, id)!.position[2]));
    stage.say(stage.preview ? `largest |z|: ${maxZ.toFixed(3)} m` : `dof(x, y, rotZ): largest |z| of any body ${maxZ.toFixed(4)} m`);
  });
  return stage.dispose;
};

export default mount;
