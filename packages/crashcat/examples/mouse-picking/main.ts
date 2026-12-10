// Mouse picking: a camera ray finds the crate under the pointer and kicks it
import {
  box,
  castRay,
  CastRayStatus,
  createClosestCastRayCollector,
  createDefaultCastRaySettings,
  filter,
  MotionType,
  rigidBody,
  updateWorld,
} from 'crashcat';
import { vec3, type Vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { arrow, dot } from '../../shared/marks.ts';
import { createStage, type View } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 4, 8.5],
    target: [0, 1.6, 0],
    spin: 0,
    hint: 'Click a crate to pick it and give it a kick; click the floor to see the hit point and normal.',
  });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [10, 0.5, 8] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
  });
  stage.view(world, floor, { color: 0xb9bec9 });

  const crate = box.create({ halfExtents: [0.5, 0.5, 0.5] });
  const views = new Map<number, View>();
  const home = new Map<number, Vec3>();
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 5 - y; x++) {
      const body = rigidBody.create(world, {
        shape: crate,
        motionType: MotionType.DYNAMIC,
        objectLayer: MOVING,
        position: [(x - (4 - y) / 2) * 1.05, 0.5 + y * 1.02, 0],
        friction: 0.6,
      });
      views.set(body.id, stage.view(world, body));
      home.set(body.id, [...body.position]);
    }
  }

  const queryFilter = filter.create(world.settings.layers);
  const collector = createClosestCastRayCollector();
  const raySettings = createDefaultCastRaySettings();
  const marker = dot(stage, 0xffffff, 0.14);
  const normalArrow = arrow(stage, 0xffffff);
  marker.visible = false;
  let flash: View | null = null;
  let flashFor = 0;

  // Casts a ray (from the camera, through the pointer) and reacts to the closest hit.
  const pick = (origin: Vec3, direction: Vec3): void => {
    collector.reset();
    castRay(world, collector, raySettings, origin, direction, 100, queryFilter);
    const hit = collector.hit;
    if (hit.status !== CastRayStatus.COLLIDING) return;
    const point = vec3.scaleAndAdd(vec3.create(), origin, direction, hit.fraction * 100);
    const body = rigidBody.get(world, hit.bodyIdB)!;
    const normal = rigidBody.getSurfaceNormal(vec3.create(), body, point, hit.subShapeId);
    marker.position.set(...point);
    marker.visible = true;
    normalArrow.set(point, normal, 1);
    if (body.motionType === MotionType.DYNAMIC) {
      // Push the crate along the ray, at the point that was hit, so it tumbles.
      rigidBody.addImpulseAtPosition(world, body, vec3.scale(vec3.create(), direction, 40), point);
      flash = views.get(body.id) ?? null;
      flashFor = 0.4;
    }
    stage.say(body.motionType === MotionType.DYNAMIC ? 'picked a crate' : 'picked the floor');
  };

  stage.click((e) => {
    const ray = stage.ray(e);
    pick(ray.origin, ray.direction);
  });
  // In a card a scripted pointer picks a random crate from the camera position.
  if (stage.preview) {
    stage.every(1300, () => {
      const ids = [...views.keys()];
      const body = rigidBody.get(world, ids[Math.floor(Math.random() * ids.length)]!);
      if (!body) return;
      const from = stage.camera.position;
      const origin: Vec3 = [from.x, from.y, from.z];
      pick(origin, vec3.normalize(vec3.create(), vec3.subtract(vec3.create(), body.position, origin)));
    });
  }

  // Every so often the pyramid is rebuilt, in the card and in the full view.
  stage.every(10000, () => {
    for (const [id, position] of home) {
      const body = rigidBody.get(world, id);
      if (!body) continue;
      rigidBody.setTransform(world, body, position, [0, 0, 0, 1], true);
      rigidBody.setLinearVelocity(world, body, [0, 0, 0]);
      rigidBody.setAngularVelocity(world, body, [0, 0, 0]);
    }
  });

  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    for (const view of views.values()) view.material.emissive.setHex(view === flash && flashFor > 0 ? 0x886600 : 0);
    flashFor -= dt;
  });
  return stage.dispose;
};

export default mount;
