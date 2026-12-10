// Impacts are counted from the closing speed in onContactAdded
// hard ones flash a ring
import * as THREE from 'three';
import { box, getWorldSpaceContactPointOnB, type Listener, MotionType, rigidBody, sphere, updateWorld } from 'crashcat';
import { vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const HARD = 5; // m/s

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [6, 7, 10], target: [0, 1.5, 0] });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [5, 0.5, 5] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
  });
  stage.view(world, floor, { color: 0xc7cbd4 });

  let hard = 0;
  let soft = 0;
  const rings: { mesh: THREE.Mesh; age: number }[] = [];
  const ringGeometry = new THREE.RingGeometry(0.5, 0.62, 32);
  const ringMaterial = new THREE.MeshBasicMaterial({ color: 0xffe066, side: THREE.DoubleSide, transparent: true, depthWrite: false });
  const point = vec3.create();

  const listener: Listener = {
    onContactAdded: (a, b, manifold) => {
      // Velocities are pre-solve here. Closing speed = relative velocity projected on the normal.
      const va = a.motionProperties.linearVelocity;
      const vb = b.motionProperties.linearVelocity;
      const n = manifold.worldSpaceNormal;
      const closing = (va[0] - vb[0]) * n[0] + (va[1] - vb[1]) * n[1] + (va[2] - vb[2]) * n[2];
      if (closing < HARD) {
        soft++;
        return;
      }
      hard++;
      getWorldSpaceContactPointOnB(point, manifold, 0);
      const mesh = new THREE.Mesh(ringGeometry, ringMaterial.clone());
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(point[0], Math.max(point[1], 0) + 0.02, point[2]);
      rings.push({ mesh: stage.add(mesh), age: 0 });
    },
  };

  const ball = sphere.create({ radius: 0.4 });
  const ids: number[] = [];
  stage.every(stage.preview ? 450 : 380, () => {
    const b = rigidBody.create(world, {
      shape: ball,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [(Math.random() - 0.5) * 6, 1 + Math.random() * 9, (Math.random() - 0.5) * 6],
      restitution: 0.55,
    });
    stage.view(world, b);
    ids.push(b.id);
    if (ids.length > 18) {
      const old = rigidBody.get(world, ids.shift()!);
      if (old) rigidBody.remove(world, old);
    }
  });

  stage.tick((dt) => {
    updateWorld(world, listener, dt);
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i]!;
      r.age += dt;
      r.mesh.scale.setScalar(1 + r.age * 3);
      (r.mesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 1 - r.age * 2.2);
      if (r.age > 0.45) {
        stage.drop(r.mesh);
        rings.splice(i, 1);
      }
    }
    stage.say(`${hard} hard impacts (over ${HARD} m/s), ${soft} soft`);
  });
  return stage.dispose;
};

export default mount;
