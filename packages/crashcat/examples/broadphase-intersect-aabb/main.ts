// Broadphase intersectAABB: bodies whose bounding boxes overlap a query box
// no exact shape test
import {
  box,
  broadphase,
  type BodyVisitor,
  filter,
  MotionType,
  type RigidBody,
  rigidBody,
  updateWorld,
} from 'crashcat';
import { quat, type Box3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { wireBox } from '../../shared/marks.ts';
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

  // Long planks tilted 45 degrees about y: each AABB is much bigger than the plank.
  const views = new Map<number, View>();
  for (let i = 0; i < 6; i++) {
    const plank = rigidBody.create(world, {
      shape: box.create({ halfExtents: [1.5, 0.4, 0.25] }),
      motionType: MotionType.STATIC,
      objectLayer: STATIC,
      position: [-5 + i * 2, 0.4, (i % 2 === 0 ? -1 : 1) * 1.4],
      quaternion: quat.setAxisAngle(quat.create(), [0, 1, 0], (i % 2 === 0 ? 1 : -1) * Math.PI / 4),
    });
    views.set(plank.id, stage.view(world, plank, { color: 0x5b6270 }));
    wireBox(stage, 0x6c7384).set(plank.aabb);
  }

  const queryFilter = filter.create(world.settings.layers);
  const touched = new Set<number>();
  const visitor: BodyVisitor = {
    shouldExit: false, // set to true inside visit() to stop the traversal early
    visit(body: RigidBody) {
      touched.add(body.id);
    },
  };

  const queryBox = wireBox(stage, 0xffe066);
  stage.tick((dt, t) => {
    updateWorld(world, undefined, dt);
    const cx = 5.5 * Math.sin(t * 0.5);
    const queryAABB: Box3 = [cx - 0.9, 0, -0.9, cx + 0.9, 1.2, 0.9];
    queryBox.set(queryAABB);

    touched.clear();
    broadphase.intersectAABB(world, queryAABB, queryFilter, visitor);

    for (const [id, view] of views) view.material.color.set(touched.has(id) ? 0xffe066 : 0x5b6270);
    stage.say(`${touched.size} AABB${touched.size === 1 ? '' : 's'} overlap the query box`);
  });
  return stage.dispose;
};

export default mount;
