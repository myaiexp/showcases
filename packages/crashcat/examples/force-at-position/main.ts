// The same push at the centre, at an end, and as a pure torque on floating rods
import * as THREE from 'three';
import { box, MotionType, rigidBody, updateWorld } from 'crashcat';
import { quat, vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 9, 8], target: [0, 0, 0], spin: 0 });
  const { world, MOVING } = quickWorld([0, 0, 0]);

  const rodShape = box.create({ halfExtents: [1.4, 0.2, 0.2], density: 100 });
  const rows = [-3, 0, 3];
  const colors = [0x7bd88f, 0xffb347, 0xb48cff];
  const ids = rows.map((x, i) => {
    const body = rigidBody.create(world, {
      shape: rodShape,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [x, 0, -3],
      linearDamping: 0,
      angularDamping: 0.1,
    });
    stage.view(world, body, { color: colors[i] });
    return body.id;
  });
  const arrows = ids.map(() => stage.add(new THREE.ArrowHelper(new THREE.Vector3(0, 0, 1), new THREE.Vector3(), 1.4, 0xffffff, 0.4, 0.25)));

  const reset = (): void => {
    ids.forEach((id, i) => {
      const b = rigidBody.get(world, id)!;
      rigidBody.setTransform(world, b, [rows[i]!, 0, -3], quat.create(), true);
      rigidBody.setLinearVelocity(world, b, [0, 0, 0]);
      rigidBody.setAngularVelocity(world, b, [0, 0, 0]);
    });
  };
  stage.every(4200, reset);

  const point = vec3.create();
  stage.tick((dt) => {
    const [centre, end, torque] = ids.map((id) => rigidBody.get(world, id)!) as [ReturnType<typeof rigidBody.get> & object, ReturnType<typeof rigidBody.get> & object, ReturnType<typeof rigidBody.get> & object];
    // 1. a force at the centre of mass only accelerates the rod
    rigidBody.addForce(world, centre, [0, 0, 60], true);
    // 2. the same force at the rod's end (a world-space point) also produces a torque
    vec3.transformQuat(point, [1.4, 0, 0], end.quaternion);
    vec3.add(point, point, end.position);
    rigidBody.addForceAtPosition(world, end, [0, 0, 60], point, true);
    // 3. addTorque turns the rod without moving its centre
    rigidBody.addTorque(world, torque, [0, 25, 0], true);
    updateWorld(world, undefined, dt);

    [centre, end, torque].forEach((b, i) => {
      const from = i === 1 ? point : b.position;
      arrows[i]!.position.set(from[0], from[1] + 0.3, from[2] - (i === 2 ? 0 : 1.4));
      arrows[i]!.visible = i !== 2;
    });
  });
  stage.say('addForce   |   addForceAtPosition   |   addTorque');
  return stage.dispose;
};

export default mount;
