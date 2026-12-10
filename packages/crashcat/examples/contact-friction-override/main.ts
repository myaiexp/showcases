// The listener overrides combinedFriction by lane: ice, slick and grip strips
// of one ramp
import { box, type Listener, MotionType, rigidBody, updateWorld } from 'crashcat';
import { quat, type Vec3, vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [3, 7, 11], target: [0, 1.4, 0], spin: 0 });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [8, 0.5, 6] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
  });
  stage.view(world, floor, { color: 0xc7cbd4 });

  // Three strips of a 20 degree ramp. Their own friction is the same; only userData differs.
  const tilt = quat.setAxisAngle(quat.create(), [0, 0, 1], -0.35);
  const lanes = [
    { z: -3, tag: 'ice', friction: 0, color: 0x4dd0e1 },
    { z: 0, tag: 'slick', friction: 0.2, color: 0xffe066 },
    { z: 3, tag: 'grip', friction: 3, color: 0xff6b6b },
  ];
  for (const lane of lanes) {
    const strip = rigidBody.create(world, {
      shape: box.create({ halfExtents: [5, 0.2, 1.3] }),
      motionType: MotionType.STATIC,
      objectLayer: STATIC,
      position: [0, 2.6, lane.z],
      quaternion: tilt,
      friction: 0.5,
      userData: lane.tag,
    });
    stage.view(world, strip, { color: lane.color });
  }

  // Added and persisted both carry settings; set the same override in both.
  const override: Listener['onContactAdded'] = (a, b, _manifold, settings) => {
    const tag = [a.userData, b.userData].find((u) => typeof u === 'string');
    const lane = lanes.find((l) => l.tag === tag);
    if (lane) settings.combinedFriction = lane.friction;
  };
  const listener: Listener = { onContactAdded: override, onContactPersisted: override };

  const place = (z: number): Vec3 => {
    const p = vec3.fromValues(-3, 0.7, 0);
    vec3.transformQuat(p, p, tilt);
    return vec3.add(p, p, [0, 2.6, z]);
  };
  const ids = lanes.map((lane) => {
    const b = rigidBody.create(world, {
      shape: box.create({ halfExtents: [0.5, 0.5, 0.5] }),
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: place(lane.z),
      quaternion: tilt,
      friction: 0.5,
    });
    stage.view(world, b, { color: lane.color });
    return b.id;
  });

  stage.every(6000, () =>
    ids.forEach((id, i) => {
      const b = rigidBody.get(world, id)!;
      rigidBody.setTransform(world, b, place(lanes[i]!.z), tilt, true);
      rigidBody.setLinearVelocity(world, b, [0, 0, 0]);
      rigidBody.setAngularVelocity(world, b, [0, 0, 0]);
    }),
  );

  stage.tick((dt) => updateWorld(world, listener, dt));
  stage.say(stage.preview ? 'combinedFriction 0 · 0.2 · 3' : 'every box has friction 0.5; the listener sets combinedFriction to 0, 0.2 and 3 by lane');
  return stage.dispose;
};

export default mount;
