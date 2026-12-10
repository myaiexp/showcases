// A bouncing ball flashes with each contact event: added, persisted, removed
import { box, type Listener, MotionType, rigidBody, sphere, updateWorld } from 'crashcat';
import { Color } from 'three';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 3.5, 9], target: [0, 2, 0], spin: 0 });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [5, 0.5, 3] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
  });
  stage.view(world, floor, { color: 0xc7cbd4 });

  const ball = rigidBody.create(world, {
    shape: sphere.create({ radius: 0.6 }),
    motionType: MotionType.DYNAMIC,
    objectLayer: MOVING,
    position: [0, 5, 0],
    restitution: 0.7,
  });
  const view = stage.view(world, ball, { color: 0xffffff });
  rigidBody.setLinearVelocity(world, ball, [1.2, 0, 0]);

  const counts = { added: 0, persisted: 0, removed: 0 };
  let flash = 'idle';
  const listener: Listener = {
    onContactAdded: () => {
      counts.added++;
      flash = 'added';
    },
    onContactPersisted: () => {
      counts.persisted++;
      flash = 'persisted';
    },
    // Here only ids are available: the body may already be gone.
    onContactRemoved: () => {
      counts.removed++;
      flash = 'removed';
    },
  };
  const colors: Record<string, Color> = {
    idle: new Color(0xf4f1ea),
    added: new Color(0x7bd88f),
    persisted: new Color(0xffe066),
    removed: new Color(0xff6b6b),
  };

  // Keep the ball bouncing near the centre.
  stage.tick((dt) => {
    flash = 'idle';
    updateWorld(world, listener, dt);
    const b = rigidBody.get(world, ball.id)!;
    if (Math.abs(b.position[0]) > 4) rigidBody.setLinearVelocity(world, b, [-Math.sign(b.position[0]) * 1.2, b.motionProperties.linearVelocity[1], 0]);
    view.material.color.copy(colors[flash]!);
    stage.say(`added ${counts.added}   persisted ${counts.persisted}   removed ${counts.removed}   (${flash})`);
  });
  return stage.dispose;
};

export default mount;
