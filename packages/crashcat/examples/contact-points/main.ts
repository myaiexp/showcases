// Contact points on A (red) and B (cyan) and the normal, kept by the contact callbacks
import * as THREE from 'three';
import { box, getWorldSpaceContactPointOnA, getWorldSpaceContactPointOnB, type Listener, MotionType, rigidBody, updateWorld } from 'crashcat';
import { quat, randomQuat, vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

interface Live {
  a: number[]; // world-space points on body A, flat x, y, z
  b: number[];
  normal: number[]; // points from A to B
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [2.8, 3.2, 4.6], target: [0, 0.6, 0] });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [5, 0.5, 5] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
    friction: 0.5,
  });
  stage.view(world, floor, { color: 0xc7cbd4 });

  // Manifolds are reused by the engine, so the callbacks copy what they need into this map.
  const contacts = new Map<string, Live>();
  const keyOf = (ia: number, ib: number, sa: number, sb: number): string => `${ia}:${ib}:${sa}:${sb}`;
  const pa = vec3.create();
  const pb = vec3.create();
  const store: Listener['onContactAdded'] = (bodyA, bodyB, manifold) => {
    const live: Live = { a: [], b: [], normal: [...manifold.worldSpaceNormal] };
    for (let i = 0; i < manifold.numContactPoints; i++) {
      live.a.push(...getWorldSpaceContactPointOnA(pa, manifold, i));
      live.b.push(...getWorldSpaceContactPointOnB(pb, manifold, i));
    }
    contacts.set(keyOf(bodyA.id, bodyB.id, manifold.subShapeIdA, manifold.subShapeIdB), live);
  };
  const listener: Listener = {
    onContactAdded: store,
    onContactPersisted: store,
    // Bodies may be gone here: only ids are safe.
    onContactRemoved: (ia, ib, sa, sb) => void contacts.delete(keyOf(ia, ib, sa, sb)),
  };

  const MAX = 48;
  const dotGeometry = new THREE.SphereGeometry(0.1, 10, 8);
  const mats = [0xff4d4d, 0x4dd0e1].map((color) => new THREE.MeshBasicMaterial({ color, depthTest: false, transparent: true }));
  const dots = [0, 1].map((k) =>
    Array.from({ length: MAX }, () => {
      const m = stage.add(new THREE.Mesh(dotGeometry, mats[k]));
      m.renderOrder = 10;
      m.visible = false;
      return m;
    }),
  );
  const lineArray = new Float32Array(MAX * 6);
  const lineGeometry = new THREE.BufferGeometry();
  lineGeometry.setAttribute('position', new THREE.BufferAttribute(lineArray, 3));
  const lines = stage.add(new THREE.LineSegments(lineGeometry, new THREE.LineBasicMaterial({ color: 0xffe066, depthTest: false })));
  lines.renderOrder = 11;
  lines.frustumCulled = false;

  const shape = box.create({ halfExtents: [0.6, 0.4, 0.5] });
  const ids: number[] = [];
  const drop = (): void => {
    const b = rigidBody.create(world, {
      shape,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [(Math.random() - 0.5) * 1.5, 2.5, (Math.random() - 0.5) * 1.5],
      quaternion: randomQuat(quat.create()),
      friction: 0.5,
    });
    rigidBody.setLinearVelocity(world, b, [(Math.random() - 0.5) * 3, 0, (Math.random() - 0.5) * 3]);
    stage.view(world, b);
    ids.push(b.id);
    if (ids.length > 3) {
      const old = rigidBody.get(world, ids.shift()!);
      if (old) rigidBody.remove(world, old);
    }
  };
  drop();
  stage.every(2600, drop);

  stage.tick((dt) => {
    updateWorld(world, listener, dt);
    let n = 0;
    for (const live of contacts.values()) {
      for (let i = 0; i < live.a.length / 3 && n < MAX; i++, n++) {
        dots[0]![n]!.position.set(live.a[i * 3]!, live.a[i * 3 + 1]!, live.a[i * 3 + 2]!);
        dots[1]![n]!.position.set(live.b[i * 3]!, live.b[i * 3 + 1]!, live.b[i * 3 + 2]!);
        for (let k = 0; k < 3; k++) {
          lineArray[n * 6 + k] = live.a[i * 3 + k]!;
          lineArray[n * 6 + 3 + k] = live.a[i * 3 + k]! + live.normal[k]! * 0.7;
        }
      }
    }
    for (let i = 0; i < MAX; i++) {
      dots[0]![i]!.visible = i < n;
      dots[1]![i]!.visible = i < n;
    }
    lineGeometry.setDrawRange(0, n * 2);
    lineGeometry.attributes.position!.needsUpdate = true;
    stage.say(stage.preview ? `${n} contact points` : `${contacts.size} live contacts, ${n} contact points   red: on A, cyan: on B, yellow: normal`);
  });
  return stage.dispose;
};

export default mount;
