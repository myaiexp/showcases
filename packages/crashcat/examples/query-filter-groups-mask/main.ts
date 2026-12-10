// Query filter, groups and masks: 32-bit group and mask bits decide which bodies a ray can hit
import {
  box,
  castRay,
  CastRayStatus,
  createClosestCastRayCollector,
  createDefaultCastRaySettings,
  cylinder,
  filter,
  MotionType,
  rigidBody,
  updateWorld,
} from 'crashcat';
import type { Vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { segment } from '../../shared/marks.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const GROUP_RED = 0b001;
const GROUP_BLUE = 0b010;
const GROUP_GREEN = 0b100;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 13, 9], target: [0, 0, 0], spin: 0, hint: 'Tick the groups the query mask should hit.' });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [9, 0.5, 9] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
  });
  stage.view(world, floor, { color: 0xb9bec9 });

  // Posts in a ring, each in one collision group.
  const teams = [
    { group: GROUP_RED, color: 0xff6b6b, name: 'red' },
    { group: GROUP_BLUE, color: 0x6c8cff, name: 'blue' },
    { group: GROUP_GREEN, color: 0x7bd88f, name: 'green' },
  ];
  const groupOf = new Map<number, number>();
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const team = teams[i % 3]!;
    const post = rigidBody.create(world, {
      shape: cylinder.create({ halfHeight: 0.8, radius: 0.5 }),
      motionType: MotionType.KINEMATIC,
      objectLayer: MOVING,
      position: [Math.cos(a) * 4.5, 0.8, Math.sin(a) * 4.5],
      collisionGroups: team.group,
    });
    groupOf.set(post.id, team.group);
    stage.view(world, post, { color: team.color });
  }

  // The query belongs to group 1; its mask names the groups it hits.
  const queryFilter = filter.create(world.settings.layers);
  queryFilter.collisionGroups = 0b0001;
  let mask = GROUP_RED | GROUP_BLUE | GROUP_GREEN;
  queryFilter.collisionMask = mask;
  const apply = (m: number): void => {
    mask = m;
    queryFilter.collisionMask = m;
  };
  const toggles = teams.map((team) =>
    stage.toggle(team.name, { checked: true, onChange: (on) => apply(on ? mask | team.group : mask & ~team.group) }),
  );
  void toggles;
  // In a card the mask walks through the combinations on its own.
  const combos = [0b111, 0b001, 0b110, 0b100, 0b011];
  let n = 0;
  if (stage.preview) stage.every(1800, () => apply(combos[++n % combos.length]!));

  const origin: Vec3 = [0, 0.8, 0];
  const collector = createClosestCastRayCollector();
  const raySettings = createDefaultCastRaySettings();
  const beams = Array.from({ length: 54 }, () => segment(stage, 0xf4f1ea, 0.025));
  const colours: Record<number, number> = { [GROUP_RED]: 0xff6b6b, [GROUP_BLUE]: 0x6c8cff, [GROUP_GREEN]: 0x7bd88f };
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
      beam.color(hitting ? colours[groupOf.get(hit.bodyIdB)!]! : 0x3a4152);
    });
    stage.say(`collisionMask = 0b${mask.toString(2).padStart(3, '0')}`);
  });
  return stage.dispose;
};

export default mount;
