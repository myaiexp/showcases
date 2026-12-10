// Query filter, broadphase layers: skip the moving or the not-moving tree entirely
import {
  addBroadphaseLayer,
  addObjectLayer,
  box,
  castRay,
  CastRayStatus,
  createClosestCastRayCollector,
  createDefaultCastRaySettings,
  createWorld,
  createWorldSettings,
  cylinder,
  enableCollision,
  filter,
  MotionType,
  registerAll,
  rigidBody,
  sphere,
  updateWorld,
} from 'crashcat';
import type { Vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { segment } from '../../shared/marks.ts';
import { createStage } from '../../shared/stage.ts';

registerAll();

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 12, 10], target: [0, 1, 0], spin: 0, hint: 'The filter cycles through three setups; pick one to hold it.' });

  const settings = createWorldSettings();
  const BP_MOVING = addBroadphaseLayer(settings);
  const BP_NOT_MOVING = addBroadphaseLayer(settings);
  const MOVING = addObjectLayer(settings, BP_MOVING);
  const NOT_MOVING = addObjectLayer(settings, BP_NOT_MOVING);
  enableCollision(settings, MOVING, NOT_MOVING);
  enableCollision(settings, MOVING, MOVING);
  const world = createWorld(settings);
  const layers = world.settings.layers;

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [9, 0.5, 9] }),
    motionType: MotionType.STATIC,
    objectLayer: NOT_MOVING,
    position: [0, -0.5, 0],
  });
  stage.view(world, floor, { color: 0xb9bec9 });
  const ball = sphere.create({ radius: 0.5 });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const pillar = rigidBody.create(world, {
      shape: cylinder.create({ halfHeight: 1.2, radius: 0.5 }),
      motionType: MotionType.STATIC,
      objectLayer: NOT_MOVING,
      position: [Math.cos(a) * 5.5, 1.2, Math.sin(a) * 5.5],
    });
    stage.view(world, pillar, { color: 0x8a8f9c });
  }
  const ballIds: number[] = [];
  const drop = (): void => {
    const a = Math.random() * Math.PI * 2;
    const r = 2 + Math.random() * 2;
    const body = rigidBody.create(world, {
      shape: ball,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [Math.cos(a) * r, 3 + Math.random() * 2, Math.sin(a) * r],
      restitution: 0.85,
    });
    stage.view(world, body, { color: 0xffb347 });
    ballIds.push(body.id);
  };
  for (let i = 0; i < 6; i++) drop();
  stage.every(2500, () => {
    for (const id of ballIds.splice(0)) rigidBody.remove(world, rigidBody.get(world, id)!);
    for (let i = 0; i < 6; i++) drop();
  });

  const queryFilter = filter.create(layers);
  const setups = [
    { label: 'both broadphase layers', apply: () => undefined },
    { label: 'moving layer disabled', apply: () => filter.disableBroadphaseLayer(queryFilter, layers, BP_MOVING) },
    { label: 'not-moving layer disabled', apply: () => filter.disableBroadphaseLayer(queryFilter, layers, BP_NOT_MOVING) },
  ];
  let current = 0;
  let held = false;
  const choose = (i: number): void => {
    current = i;
    filter.enableAllLayers(queryFilter, layers);
    setups[i]!.apply();
  };
  stage.select('filter', {
    options: setups.map((s, i) => ({ value: i, label: s.label })),
    value: 0,
    onChange: (i) => { held = true; choose(i); },
  });
  stage.every(2000, () => { if (!held) choose((current + 1) % setups.length); });

  const origin: Vec3 = [0, 1, 0];
  const collector = createClosestCastRayCollector();
  const raySettings = createDefaultCastRaySettings();
  const beams = Array.from({ length: 48 }, () => segment(stage, 0xf4f1ea, 0.025));
  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    beams.forEach((beam, i) => {
      const a = (i / beams.length) * Math.PI * 2;
      const direction: Vec3 = [Math.cos(a), 0, Math.sin(a)];
      collector.reset();
      castRay(world, collector, raySettings, origin, direction, 9, queryFilter);
      const hit = collector.hit;
      const hitting = hit.status === CastRayStatus.COLLIDING;
      const distance = hitting ? hit.fraction * 9 : 9;
      beam.set(origin, [direction[0] * distance, 1, direction[2] * distance]);
      beam.color(!hitting ? 0x3a4152 : rigidBody.get(world, hit.bodyIdB)!.objectLayer === MOVING ? 0xffb347 : 0xf4f1ea);
    });
    stage.say(setups[current]!.label);
  });
  return stage.dispose;
};

export default mount;
