// Broadphase intersectPoint: bounding boxes that contain a point
// versus the exact collidePoint answer
import {
  box,
  broadphase,
  type BodyVisitor,
  collidePoint,
  createAnyCollidePointCollector,
  createDefaultCollidePointSettings,
  filter,
  MotionType,
  type RigidBody,
  rigidBody,
  updateWorld,
} from 'crashcat';
import { quat, type Vec3 } from 'mathcat';
import type * as THREE from 'three';
import type { Mount } from '@/types.ts';
import { dot, wireBox } from '../../shared/marks.ts';
import { createStage, type View } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 10, 7], target: [0, 0, 0], spin: 0 });
  const { world, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [8, 0.5, 5] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
  });
  stage.view(world, floor, { color: 0xb9bec9 });

  const views = new Map<number, View>();
  for (let i = 0; i < 5; i++) {
    const plank = rigidBody.create(world, {
      shape: box.create({ halfExtents: [1.8, 0.8, 0.3] }),
      motionType: MotionType.STATIC,
      objectLayer: STATIC,
      position: [-5 + i * 2.5, 0.8, (i % 2 === 0 ? -0.9 : 0.9)],
      quaternion: quat.setAxisAngle(quat.create(), [0, 1, 0], (i % 2 === 0 ? 1 : -1) * Math.PI / 4),
    });
    views.set(plank.id, stage.view(world, plank, { color: 0x5b6270 }));
    wireBox(stage, 0x6c7384).set(plank.aabb);
  }

  const queryFilter = filter.create(world.settings.layers);
  const inBox = new Set<number>();
  const visitor: BodyVisitor = {
    shouldExit: false,
    visit(body: RigidBody) {
      inBox.add(body.id);
    },
  };
  const exact = createAnyCollidePointCollector();
  const pointSettings = createDefaultCollidePointSettings();
  const probe = dot(stage, 0xffffff, 0.16);

  stage.tick((dt, t) => {
    updateWorld(world, undefined, dt);
    const point: Vec3 = [6 * Math.sin(t * 0.35), 0.8, 1.6 * Math.sin(t * 1.1)];
    probe.position.set(...point);

    inBox.clear();
    broadphase.intersectPoint(world, point, queryFilter, visitor);

    let inside = 0;
    for (const [id, view] of views) {
      let colour = 0x5b6270;
      if (inBox.has(id)) {
        // The exact test: restrict it to this one body with a body filter.
        exact.reset();
        const only = { ...queryFilter, bodyFilter: (b: RigidBody) => b.id === id };
        collidePoint(world, exact, pointSettings, point, only);
        colour = exact.hit ? 0x7bd88f : 0xffe066;
        if (exact.hit) inside++;
      }
      view.material.color.set(colour);
    }
    (probe.material as THREE.MeshBasicMaterial).color.set(inside ? 0x7bd88f : 0xffffff);
    stage.say(`${inBox.size} AABB${inBox.size === 1 ? '' : 's'} contain the point, ${inside} body really does`);
  });
  return stage.dispose;
};

export default mount;
