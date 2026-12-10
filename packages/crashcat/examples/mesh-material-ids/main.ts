// Per-triangle material ids on a mesh ramp pick the friction: grip, ice, grip
import * as THREE from 'three';
import { box, type Listener, MotionType, rigidBody, triangleMesh, updateWorld } from 'crashcat';
import { quat, type Vec3, vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const GRIP = 0;
const ICE = 1;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [2, 7, 12], target: [0.5, 2.2, 0], spin: 0 });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [9, 0.5, 5] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
  });
  stage.view(world, floor, { color: 0xc7cbd4 });

  // A 10 m strip of 1 m cells, two triangles each; materialIndices has one entry per triangle.
  // The middle four cells (x from -2 to 2) are ice.
  const positions: number[] = [];
  const indices: number[] = [];
  const materialIndices: number[] = [];
  for (let i = 0; i <= 10; i++) positions.push(i - 5, 0, -1.6, i - 5, 0, 1.6);
  for (let i = 0; i < 10; i++) {
    const a = i * 2;
    indices.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
    const id = i >= 3 && i < 7 ? ICE : GRIP;
    materialIndices.push(id, id);
  }
  const tilt = quat.setAxisAngle(quat.create(), [0, 0, 1], -0.4);
  const ramp = rigidBody.create(world, {
    shape: triangleMesh.create({ positions, indices, materialIndices }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, 3, 0],
    quaternion: tilt,
    friction: 0.5,
  });
  stage.view(world, ramp, { color: 0xc7cbd4 });
  // Paint the zones on top (visual only), in the ramp's tilted frame.
  const paint = new THREE.Group();
  paint.position.set(0, 3, 0);
  paint.quaternion.set(...tilt);
  for (const [x0, x1, color] of [[-5, -2, 0xff6b6b], [-2, 2, 0x4dd0e1], [2, 5, 0xff6b6b]] as const) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 0.02, 3.2), new THREE.MeshStandardMaterial({ color, roughness: 0.8 }));
    strip.position.set((x0 + x1) / 2, 0.012, 0);
    paint.add(strip);
  }
  stage.add(paint);

  // The mesh's material id is in manifold.materialIdA or B, depending on which body is A.
  const pick: Listener['onContactAdded'] = (a, b, manifold, settings) => {
    if (a.id !== ramp.id && b.id !== ramp.id) return;
    const id = a.id === ramp.id ? manifold.materialIdA : manifold.materialIdB;
    settings.combinedFriction = id === ICE ? 0 : 2;
  };
  const listener: Listener = { onContactAdded: pick, onContactPersisted: pick };

  const place = (z: number): Vec3 => {
    const p = vec3.fromValues(-0.8, 0.6, z);
    vec3.transformQuat(p, p, tilt);
    return vec3.add(p, p, [0, 3, 0]);
  };
  const lanes = [-1, 0, 1].map((z) => z * 1.05);
  const ids = lanes.map((z, i) => {
    const b = rigidBody.create(world, {
      shape: box.create({ halfExtents: [0.5, 0.5, 0.5] }),
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: place(z),
      quaternion: tilt,
      friction: 0.5,
    });
    stage.view(world, b, { color: [0xffe066, 0xb48cff, 0x7bd88f][i] });
    return b.id;
  });
  stage.every(5500, () =>
    ids.forEach((id, i) => {
      const b = rigidBody.get(world, id)!;
      rigidBody.setTransform(world, b, place(lanes[i]!), tilt, true);
      rigidBody.setLinearVelocity(world, b, [0, 0, 0]);
      rigidBody.setAngularVelocity(world, b, [0, 0, 0]);
    }),
  );

  stage.tick((dt) => updateWorld(world, listener, dt));
  stage.say(stage.preview ? 'material id 1 = ice, 0 = grip' : 'triangleMesh materialIndices: id 1 (cyan) is ice, id 0 (red) is grip; the listener maps ids to friction');
  return stage.dispose;
};

export default mount;
