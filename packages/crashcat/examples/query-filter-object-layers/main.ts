// Query filter, object layers: rays only see the layers the filter enables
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
  filter,
  MotionType,
  registerAll,
  rigidBody,
  updateWorld,
} from 'crashcat';
import type { Vec3 } from 'mathcat';
import { quat } from 'mathcat';
import type { Mount } from '@/types.ts';
import { segment } from '../../shared/marks.ts';
import { createStage } from '../../shared/stage.ts';

registerAll();

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 13, 9], target: [0, 0, 0], spin: 0, hint: 'The filter cycles through four setups; pick one to hold it.' });

  // Layers: one broadphase layer for the walls and one for the posts; each team of posts is its own object layer.
  const settings = createWorldSettings();
  const BP_WALLS = addBroadphaseLayer(settings);
  const BP_POSTS = addBroadphaseLayer(settings);
  const WALL = addObjectLayer(settings, BP_WALLS);
  const RED = addObjectLayer(settings, BP_POSTS);
  const BLUE = addObjectLayer(settings, BP_POSTS);
  const GREEN = addObjectLayer(settings, BP_POSTS);
  const world = createWorld(settings);
  const layers = world.settings.layers;

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [9, 0.5, 9] }),
    motionType: MotionType.STATIC,
    objectLayer: WALL,
    position: [0, -0.5, 0],
  });
  stage.view(world, floor, { color: 0xb9bec9 });
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const wall = rigidBody.create(world, {
      shape: box.create({ halfExtents: [1.3, 0.7, 0.2] }),
      motionType: MotionType.STATIC,
      objectLayer: WALL,
      position: [Math.cos(a) * 6.5, 0.7, Math.sin(a) * 6.5],
      quaternion: quat.setAxisAngle(quat.create(), [0, 1, 0], -a + Math.PI / 2),
    });
    stage.view(world, wall, { color: 0x8a8f9c });
  }
  const teams = [{ layer: RED, color: 0xff6b6b }, { layer: BLUE, color: 0x6c8cff }, { layer: GREEN, color: 0x7bd88f }];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + 0.2;
    const team = teams[i % 3]!;
    const post = rigidBody.create(world, {
      shape: cylinder.create({ halfHeight: 0.8, radius: 0.4 }),
      motionType: MotionType.KINEMATIC,
      objectLayer: team.layer,
      position: [Math.cos(a) * 3, 0.8, Math.sin(a) * 3],
    });
    stage.view(world, post, { color: team.color });
  }

  const setups = [
    { label: 'all layers', apply: () => { /* filter.create() starts with everything on */ } },
    { label: 'only RED', apply: (f: filter.Filter) => { filter.disableAllLayers(f, layers); filter.enableObjectLayer(f, layers, RED); } },
    { label: 'everything but BLUE', apply: (f: filter.Filter) => filter.disableObjectLayer(f, layers, BLUE) },
    { label: 'only WALL', apply: (f: filter.Filter) => { filter.disableAllLayers(f, layers); filter.enableObjectLayer(f, layers, WALL); } },
  ];
  const queryFilter = filter.create(layers);
  let current = 0;
  let held = false;
  const choose = (i: number): void => {
    current = i;
    filter.enableAllLayers(queryFilter, layers);
    setups[i]!.apply(queryFilter);
  };
  stage.select('filter', {
    options: setups.map((s, i) => ({ value: i, label: s.label })),
    value: 0,
    onChange: (i) => { held = true; choose(i); },
  });
  stage.every(2200, () => { if (!held) choose((current + 1) % setups.length); });

  const origin: Vec3 = [0, 0.8, 0];
  const collector = createClosestCastRayCollector();
  const raySettings = createDefaultCastRaySettings();
  const beams = Array.from({ length: 48 }, () => segment(stage, 0xf4f1ea, 0.025));
  const colours: Record<number, number> = { [WALL]: 0xf4f1ea, [RED]: 0xff6b6b, [BLUE]: 0x6c8cff, [GREEN]: 0x7bd88f };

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
      beam.set(origin, [direction[0] * distance, 0.8, direction[2] * distance]);
      beam.color(hitting ? colours[rigidBody.get(world, hit.bodyIdB)!.objectLayer]! : 0x3a4152);
    });
    stage.say(setups[current]!.label);
  });
  return stage.dispose;
};

export default mount;
