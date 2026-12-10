// Cast Shape, all: every body a swept capsule would touch lights up
import {
  box,
  capsule,
  castShape,
  CastShapeStatus,
  createAllCastShapeCollector,
  createDefaultCastShapeSettings,
  filter,
  MotionType,
  rigidBody,
  updateWorld,
} from 'crashcat';
import { vec3, type Vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { ghost, segment } from '../../shared/marks.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';
import type { View } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [-3, 10, 9], target: [0, 0, 0], spin: 0 });
  const { world, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [10, 0.5, 6] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
  });
  stage.view(world, floor, { color: 0xb9bec9 });

  // A grid of blocks: the sweep crosses whichever ones lie in its path.
  const views = new Map<number, View>();
  const block = box.create({ halfExtents: [0.45, 0.6, 0.45] });
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 4; j++) {
      const body = rigidBody.create(world, {
        shape: block,
        motionType: MotionType.STATIC,
        objectLayer: STATIC,
        position: [-3 + i * 1.8, 0.6, -2.7 + j * 1.8],
      });
      views.set(body.id, stage.view(world, body, { color: 0x5b6270 }));
    }
  }

  // A capsule lying along z, swept in +x across the grid.
  const probe = capsule.create({ halfHeightOfCylinder: 0.6, radius: 0.4 });
  const lying: [number, number, number, number] = [Math.SQRT1_2, 0, 0, Math.SQRT1_2];
  const scale: Vec3 = [1, 1, 1];
  const displacement: Vec3 = [8, 0, 0];
  const queryFilter = filter.create(world.settings.layers);
  const collector = createAllCastShapeCollector();
  const castSettings = createDefaultCastShapeSettings();

  const from = ghost(stage, probe, 0xffe066, 0.6);
  from.quaternion.set(...lying);
  const path = segment(stage, 0xffe066, 0.03);

  stage.tick((dt, t) => {
    updateWorld(world, undefined, dt);
    const position: Vec3 = [-5.5, 0.6, 1.5 * Math.sin(t * 0.7)];
    from.position.set(...position);
    path.set(position, vec3.add(vec3.create(), position, displacement));

    collector.reset();
    castShape(world, collector, castSettings, probe, position, lying, scale, displacement, queryFilter);

    const hitIds = new Set<number>();
    for (const hit of collector.hits) if (hit.status === CastShapeStatus.COLLIDING) hitIds.add(hit.bodyIdB);
    for (const [id, view] of views) view.material.color.set(hitIds.has(id) ? 0xff8ad8 : 0x5b6270);
    stage.say(`${hitIds.size} bodies along the sweep`);
  });
  return stage.dispose;
};

export default mount;
