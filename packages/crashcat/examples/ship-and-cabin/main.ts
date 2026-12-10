// A world inside a ship: cargo in the hold lives in its own world
// with gravity turned into the ship's frame
import * as THREE from 'three';
import { box, MotionType, rigidBody, sphere, updateWorld } from 'crashcat';
import { quat, type Quat, type Vec3, vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 4, 12], target: [0, 1.5, 0], spin: 0.04, hint: 'Swell sets how hard the ship rolls; drag to orbit.' });

  // The outside world: a kinematic hull rolling on the swell, barrels loose on its deck.
  const outside = quickWorld();
  const hull = rigidBody.create(outside.world, { shape: box.create({ halfExtents: [3, 0.25, 1.6] }), motionType: MotionType.KINEMATIC, objectLayer: outside.MOVING, position: [0, 0, 0] });
  stage.view(outside.world, hull, { color: 0x9c6b43 });
  for (let i = 0; i < 6; i++) {
    const barrel = rigidBody.create(outside.world, { shape: sphere.create({ radius: 0.25 }), motionType: MotionType.DYNAMIC, objectLayer: outside.MOVING, position: [(i - 2.5) * 0.9, 0.6, 1.1] });
    stage.view(outside.world, barrel, { color: 0xffb347 });
  }

  // The hold: a separate world in ship coordinates. Its walls never move, so it never sees the swell,
  // only a gravity vector that follows the ship's roll.
  const hold = quickWorld();
  const shipFrame = stage.add(new THREE.Group());
  const walls: [Vec3, Vec3][] = [[[2.2, 0.1, 1], [0, 0.35, -0.3]], [[0.1, 0.7, 1], [-2.2, 1, -0.3]], [[0.1, 0.7, 1], [2.2, 1, -0.3]], [[2.2, 0.7, 0.1], [0, 1, -1.3]]];
  for (const [halfExtents, position] of walls) {
    const wall = rigidBody.create(hold.world, { shape: box.create({ halfExtents }), motionType: MotionType.STATIC, objectLayer: hold.STATIC, position });
    shipFrame.add(stage.view(hold.world, wall, { color: 0xc9a27a }).object);
  }
  for (let i = 0; i < 14; i++) {
    const crate = rigidBody.create(hold.world, { shape: box.create({ halfExtents: [0.2, 0.2, 0.2] }), motionType: MotionType.DYNAMIC, objectLayer: hold.MOVING, position: [(i % 7 - 3) * 0.5, 0.7 + Math.floor(i / 7) * 0.45, -0.4], allowSleeping: false });
    // The view is moved into the ship's group, so its hold coordinates are drawn on the ship.
    shipFrame.add(stage.view(hold.world, crate, { color: `hsl(${180 + i * 12}, 70%, 60%)` }).object);
  }

  let swell = 0.32;
  stage.slider('Swell', { min: 0, max: 0.6, step: 0.02, value: swell, format: (v) => `${Math.round((v * 180) / Math.PI)}°`, onInput: (v) => (swell = v) });

  const roll: Quat = quat.create();
  const inverse: Quat = quat.create();
  const g: Vec3 = [0, 0, 0];
  stage.tick((dt, t) => {
    // Roll the hull towards this frame's angle; moveKinematic sets the velocities that get it there.
    quat.setAxisAngle(roll, [0, 0, 1], Math.sin(t * 0.9) * swell);
    rigidBody.moveKinematic(hull, [0, Math.sin(t * 1.3) * 0.15, 0], roll, dt);
    updateWorld(outside.world, undefined, dt);

    // The hold's gravity is world gravity seen from the ship: rotated by the inverse of the roll.
    quat.invert(inverse, hull.quaternion);
    vec3.transformQuat(g, [0, -9.81, 0], inverse);
    hold.world.settings.gravity = g;
    updateWorld(hold.world, undefined, dt);

    shipFrame.position.set(hull.position[0], hull.position[1], hull.position[2]);
    shipFrame.quaternion.set(hull.quaternion[0], hull.quaternion[1], hull.quaternion[2], hull.quaternion[3]);
    stage.say(`hold gravity in ship coordinates: [${g.map((v) => v.toFixed(1)).join(', ')}]`);
  });
  return stage.dispose;
};

export default mount;
