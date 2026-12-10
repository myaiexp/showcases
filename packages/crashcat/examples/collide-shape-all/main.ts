// Collide Shape, all: an explosion radius that pushes every body it overlaps
import {
  box,
  collideShape,
  createAllCollideShapeCollector,
  createDefaultCollideShapeSettings,
  filter,
  MotionType,
  rigidBody,
  sphere,
  updateWorld,
} from 'crashcat';
import { vec3, type Vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { ghost } from '../../shared/marks.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [-3, 7, 11],
    target: [0, 1.5, 0],
    spin: 0.1,
    hint: 'Click the floor or a crate to set off an explosion there.',
  });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [12, 0.5, 8] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
  });
  stage.view(world, floor, { color: 0xb9bec9 });

  // A wall of crates.
  const crate = box.create({ halfExtents: [0.45, 0.45, 0.45] });
  const crates: number[] = [];
  const build = (): void => {
    for (const id of crates.splice(0)) {
      const old = rigidBody.get(world, id);
      if (old) rigidBody.remove(world, old);
    }
    for (let y = 0; y < 5; y++) {
      for (let x = -3; x <= 3; x++) {
        const body = rigidBody.create(world, {
          shape: crate,
          motionType: MotionType.DYNAMIC,
          objectLayer: MOVING,
          position: [x * 0.95, 0.46 + y * 0.92, 0],
          friction: 0.6,
        });
        stage.view(world, body);
        crates.push(body.id);
      }
    }
  };
  build();

  const radius = 3;
  const blast = sphere.create({ radius });
  const blastView = ghost(stage, blast, 0xffb347, 0.35);
  blastView.visible = false;
  const queryFilter = filter.create(world.settings.layers);
  const collector = createAllCollideShapeCollector();
  const overlapSettings = createDefaultCollideShapeSettings();
  let age = Infinity;

  const detonate = (centre: Vec3): void => {
    collector.reset();
    collideShape(world, collector, overlapSettings, blast, centre, [0, 0, 0, 1], [1, 1, 1], queryFilter);
    for (const hit of collector.hits) {
      const body = rigidBody.get(world, hit.bodyIdB);
      if (!body || body.motionType !== MotionType.DYNAMIC) continue;
      const away = vec3.subtract(vec3.create(), body.position, centre);
      away[1] += 0.8; // a little lift
      vec3.normalize(away, away);
      rigidBody.addLinearVelocity(world, body, vec3.scale(away, away, 9));
    }
    blastView.position.set(...centre);
    age = 0;
    stage.say(`${collector.hits.length} bodies inside the blast`);
  };

  stage.click((e) => {
    const { origin, direction } = stage.ray(e);
    // Where the camera ray meets the plane y = 1 (mid-height of the wall).
    const s = (1 - origin[1]) / direction[1];
    if (s > 0) detonate(vec3.scaleAndAdd(vec3.create(), origin, direction, s));
  });
  const spots: Vec3[] = [[-2.2, 1, 0.5], [2.6, 1.5, 0.5], [0, 2.5, 0.5], [-1, 0.5, 0.5]];
  let n = 0;
  stage.every(3200, () => {
    if (n % spots.length === 0) build();
    detonate(spots[n++ % spots.length]!);
  });

  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    age += dt;
    blastView.visible = age < 0.5;
    blastView.scale.setScalar(0.2 + age * 1.6);
    blastView.material.opacity = Math.max(0, 0.4 - age * 0.8);
  });
  return stage.dispose;
};

export default mount;
