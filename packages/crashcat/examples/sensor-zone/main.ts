// A sensor box lights up while balls pass through it, and touches none of them
import { box, type Listener, MotionType, rigidBody, sphere, updateWorld } from 'crashcat';
import { Color } from 'three';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [8, 5, 10], target: [0, 2.5, 0] });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [5, 0.5, 5] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
  });
  stage.view(world, floor, { color: 0xc7cbd4 });

  // The trigger zone: a sensor detects overlaps without any collision response.
  const zone = rigidBody.create(world, {
    shape: box.create({ halfExtents: [2, 1.2, 2] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, 3, 0],
    sensor: true,
  });
  const zoneView = stage.view(world, zone, { color: 0x4dd0e1, opacity: 0.25, shadow: false });
  const IDLE = new Color(0x4dd0e1);
  const LIT = new Color(0xffe066);

  const inside = new Set<number>();
  let entered = 0;
  const listener: Listener = {
    onContactAdded: (a, b) => {
      if (a.id !== zone.id && b.id !== zone.id) return;
      inside.add(a.id === zone.id ? b.id : a.id);
      entered++;
    },
    // After a removal the bodies may be gone, so only their ids are used.
    onContactRemoved: (idA, idB) => {
      inside.delete(idA === zone.id ? idB : idA);
    },
  };

  const shape = sphere.create({ radius: 0.4 });
  stage.every(stage.preview ? 650 : 800, () => {
    const ball = rigidBody.create(world, {
      shape,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [(Math.random() - 0.5) * 3.6, 8, (Math.random() - 0.5) * 3.6],
      restitution: 0.5,
    });
    stage.view(world, ball);
    stage.after(6000, () => {
      const b = rigidBody.get(world, ball.id);
      if (b) rigidBody.remove(world, b);
    });
  });

  stage.tick((dt) => {
    updateWorld(world, listener, dt);
    zoneView.material.color.copy(inside.size > 0 ? LIT : IDLE);
    zoneView.material.opacity = inside.size > 0 ? 0.45 : 0.2;
    stage.say(`${inside.size} inside the zone, ${entered} entered so far`);
  });
  return stage.dispose;
};

export default mount;
