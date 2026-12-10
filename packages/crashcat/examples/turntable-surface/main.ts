// A static disc swirls its riders with relativeAngularSurfaceVelocity
import { box, cylinder, type Listener, MotionType, rigidBody, sphere, updateWorld } from 'crashcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 7, 8], target: [0, 0.4, 0], spin: 0 });
  const { world, MOVING, STATIC } = quickWorld();

  // The turntable is created first on purpose: the angular surface velocity is applied about
  // body 1's centre, and bodies are ordered by id, so the disc needs the lower id.
  const disc = rigidBody.create(world, {
    shape: cylinder.create({ halfHeight: 0.2, radius: 4 }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.2, 0],
    friction: 1,
  });
  stage.view(world, disc, { color: 0x55596a });
  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [6, 0.3, 6] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.7, 0],
  });
  stage.view(world, floor, { color: 0xc7cbd4 });

  const SPIN = 1.1; // rad/s about y
  const spin: Listener['onContactAdded'] = (a, b, _m, settings) => {
    if (a.id !== disc.id && b.id !== disc.id) return;
    settings.relativeAngularSurfaceVelocity[1] = a.id === disc.id ? SPIN : -SPIN;
  };
  const listener: Listener = { onContactAdded: spin, onContactPersisted: spin };

  const shapes = [box.create({ halfExtents: [0.4, 0.4, 0.4] }), sphere.create({ radius: 0.4 })];
  const ids: number[] = [];
  const load = (): void => {
    for (const id of ids.splice(0)) {
      const old = rigidBody.get(world, id);
      if (old) rigidBody.remove(world, old);
    }
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const r = 1 + (i % 3) * 0.9;
      const b = rigidBody.create(world, {
        shape: shapes[i % 2]!,
        motionType: MotionType.DYNAMIC,
        objectLayer: MOVING,
        position: [Math.cos(a) * r, 0.6, Math.sin(a) * r],
        friction: 1,
      });
      stage.view(world, b);
      ids.push(b.id);
    }
  };
  load();
  stage.every(9000, load);

  stage.tick((dt) => updateWorld(world, listener, dt));
  stage.say('the disc is static; relativeAngularSurfaceVelocity.y turns the surface under the bodies');
  return stage.dispose;
};

export default mount;
