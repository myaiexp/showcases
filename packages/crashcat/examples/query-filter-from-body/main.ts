// Query filter, setFromBody and copy: rays that see what a body collides with
// and a tweaked copy
import {
  addBroadphaseLayer,
  addObjectLayer,
  box,
  capsule,
  castRay,
  CastRayStatus,
  createClosestCastRayCollector,
  createDefaultCastRaySettings,
  createWorld,
  createWorldSettings,
  enableCollision,
  filter,
  MotionType,
  registerAll,
  rigidBody,
  updateWorld,
} from 'crashcat';
import type { Vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { segment } from '../../shared/marks.ts';
import { createStage } from '../../shared/stage.ts';

registerAll();

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 12, 9], target: [0, 0, 1], spin: 0 });

  // Layers: the pawn collides with WORLD and CRATE but not GHOST (decor it walks through).
  const settings = createWorldSettings();
  const BP_STATIC = addBroadphaseLayer(settings);
  const BP_MOVING = addBroadphaseLayer(settings);
  const WORLD = addObjectLayer(settings, BP_STATIC);
  const GHOST = addObjectLayer(settings, BP_STATIC);
  const CRATE = addObjectLayer(settings, BP_MOVING);
  const PAWN = addObjectLayer(settings, BP_MOVING);
  enableCollision(settings, PAWN, WORLD);
  enableCollision(settings, PAWN, CRATE);
  enableCollision(settings, CRATE, WORLD);
  const world = createWorld(settings);
  const layers = world.settings.layers;

  const make = (halfExtents: Vec3, position: Vec3, layer: number, color: number, opacity = 1): void => {
    const body = rigidBody.create(world, { shape: box.create({ halfExtents }), motionType: MotionType.STATIC, objectLayer: layer, position });
    stage.view(world, body, { color, opacity });
  };
  make([9, 0.5, 8], [0, -0.5, 0], WORLD, 0xb9bec9);
  make([8, 1, 0.3], [0, 1, 7], WORLD, 0x8a8f9c); // back wall
  make([1.6, 0.9, 0.3], [-3.5, 0.9, 3.8], GHOST, 0xb48cff, 0.4); // ghost walls
  make([1.6, 0.9, 0.3], [3.5, 0.9, 3.8], GHOST, 0xb48cff, 0.4);
  make([0.8, 0.8, 0.8], [0, 0.8, 3.5], CRATE, 0xffb347); // a crate dead ahead

  const pawn = rigidBody.create(world, {
    shape: capsule.create({ halfHeightOfCylinder: 0.4, radius: 0.4 }),
    motionType: MotionType.KINEMATIC,
    objectLayer: PAWN,
    position: [0, 0.8, -4],
  });
  stage.view(world, pawn, { color: 0x4dd0e1 });

  // A: exactly what the pawn collides with. B: a copy of A that also ignores crates.
  const seesLikePawn = filter.create(layers);
  filter.setFromBody(seesLikePawn, layers, pawn);
  const seesThroughCrates = filter.create(layers);
  filter.copy(seesThroughCrates, seesLikePawn);
  filter.disableObjectLayer(seesThroughCrates, layers, CRATE);

  const origin: Vec3 = [0, 0.8, -4];
  const collector = createClosestCastRayCollector();
  const raySettings = createDefaultCastRaySettings();
  const wide = Array.from({ length: 15 }, () => segment(stage, 0x4dd0e1, 0.05));
  const thin = Array.from({ length: 15 }, () => segment(stage, 0xffe066, 0.02));
  const cast = (f: typeof seesLikePawn, direction: Vec3): number => {
    collector.reset();
    castRay(world, collector, raySettings, origin, direction, 14, f);
    return collector.hit.status === CastRayStatus.COLLIDING ? collector.hit.fraction * 14 : 14;
  };
  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    for (let i = 0; i < wide.length; i++) {
      const a = (i / (wide.length - 1) - 0.5) * 1.3;
      const direction: Vec3 = [Math.sin(a), 0, Math.cos(a)];
      const dA = cast(seesLikePawn, direction);
      const dB = cast(seesThroughCrates, direction);
      wide[i]!.set(origin, [direction[0] * dA, 0.8, -4 + direction[2] * dA]);
      thin[i]!.set([direction[0] * dA, 0.8, -4 + direction[2] * dA], [direction[0] * dB, 0.8, -4 + direction[2] * dB]);
    }
    stage.say('blue: setFromBody filter. yellow: where a copy without the crate layer reaches');
  });
  return stage.dispose;
};

export default mount;
