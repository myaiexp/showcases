// Query filter, bodyFilter: a callback that decides, body by body
// what a ray may hit
import {
  box,
  capsule,
  castRay,
  CastRayStatus,
  createClosestCastRayCollector,
  createDefaultCastRaySettings,
  cylinder,
  filter,
  MotionType,
  type RigidBody,
  rigidBody,
  updateWorld,
} from 'crashcat';
import type { Vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { segment } from '../../shared/marks.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 13, 9], target: [0, 0, 0], spin: 0, hint: 'Toggle the two rules the body filter applies.' });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [9, 0.5, 9] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
  });
  stage.view(world, floor, { color: 0xb9bec9 });

  // Static posts (grey) and dynamic crates (orange) in a ring, and the player pawn, tagged through userData.
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const dynamic = i % 2 === 1;
    const body = rigidBody.create(world, {
      shape: dynamic ? box.create({ halfExtents: [0.45, 0.45, 0.45] }) : cylinder.create({ halfHeight: 0.8, radius: 0.45 }),
      motionType: dynamic ? MotionType.DYNAMIC : MotionType.STATIC,
      objectLayer: dynamic ? MOVING : STATIC,
      position: [Math.cos(a) * 5, dynamic ? 0.46 : 0.8, Math.sin(a) * 5],
    });
    stage.view(world, body, { color: dynamic ? 0xffb347 : 0x8a8f9c });
  }
  const player = rigidBody.create(world, {
    shape: capsule.create({ halfHeightOfCylinder: 0.4, radius: 0.4 }),
    motionType: MotionType.KINEMATIC,
    objectLayer: MOVING,
    position: [0, 0.8, 0],
  });
  player.userData = 'player';
  stage.view(world, player, { color: 0x4dd0e1 });

  let ignorePlayer = true;
  let onlyDynamic = false;
  const queryFilter = filter.create(world.settings.layers);
  queryFilter.bodyFilter = (body: RigidBody) => {
    if (ignorePlayer && body.userData === 'player') return false;
    if (onlyDynamic && body.motionType !== MotionType.DYNAMIC) return false;
    return true;
  };
  const toggleIgnore = stage.toggle('ignore the player', { checked: ignorePlayer, onChange: (v) => (ignorePlayer = v) });
  const toggleDynamic = stage.toggle('only dynamic bodies', { checked: onlyDynamic, onChange: (v) => (onlyDynamic = v) });
  // Cards cycle the four combinations.
  let n = 0;
  if (stage.preview) {
    stage.every(1800, () => {
      n++;
      ignorePlayer = (n & 1) === 1 || n % 4 === 0;
      onlyDynamic = n % 4 >= 2;
      toggleIgnore?.set(ignorePlayer);
      toggleDynamic?.set(onlyDynamic);
    });
  }

  const origin: Vec3 = [0, 0.8, 0];
  const collector = createClosestCastRayCollector();
  const raySettings = createDefaultCastRaySettings();
  const beams = Array.from({ length: 54 }, () => segment(stage, 0xf4f1ea, 0.025));
  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    beams.forEach((beam, i) => {
      const a = (i / beams.length) * Math.PI * 2;
      const direction: Vec3 = [Math.cos(a), 0, Math.sin(a)];
      collector.reset();
      castRay(world, collector, raySettings, origin, direction, 7, queryFilter);
      const hit = collector.hit;
      const hitting = hit.status === CastRayStatus.COLLIDING;
      const distance = hitting ? hit.fraction * 7 : 7;
      beam.set(origin, [direction[0] * distance, 0.8, direction[2] * distance]);
      const body = hitting ? rigidBody.get(world, hit.bodyIdB)! : null;
      beam.color(!body ? 0x3a4152 : body.userData === 'player' ? 0x4dd0e1 : body.motionType === MotionType.DYNAMIC ? 0xffb347 : 0xf4f1ea);
    });
    stage.say(`${ignorePlayer ? 'ignoring the player' : 'player is hit'}, ${onlyDynamic ? 'only dynamic bodies' : 'any motion type'}`);
  });
  return stage.dispose;
};

export default mount;
