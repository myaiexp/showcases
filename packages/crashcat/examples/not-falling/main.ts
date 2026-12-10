// Why doesn't it fall? Five bodies, four of them held up by one of the README's common causes
import { box, dof, MotionType, rigidBody, updateWorld } from 'crashcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 4, 12], target: [0, 2.2, 0], spin: 0 });
  const { world, MOVING, STATIC } = quickWorld();
  const ground = rigidBody.create(world, { shape: box.create({ halfExtents: [6, 0.5, 2] }), motionType: MotionType.STATIC, objectLayer: STATIC, position: [0, -0.5, 0] });
  stage.view(world, ground, { color: 0xd9d4c7 });

  const cube = box.create({ halfExtents: [0.4, 0.4, 0.4] });
  const cases = [
    { label: 'STATIC', motionType: MotionType.STATIC, layer: STATIC },
    { label: 'KINEMATIC', motionType: MotionType.KINEMATIC, layer: MOVING },
    { label: 'gravityFactor 0', motionType: MotionType.DYNAMIC, layer: MOVING, gravityFactor: 0 },
    { label: 'y translation locked', motionType: MotionType.DYNAMIC, layer: MOVING, allowedDegreesOfFreedom: dof(true, false, true, true, true, true) },
    { label: 'DYNAMIC: falls', motionType: MotionType.DYNAMIC, layer: MOVING },
  ];
  const ids = cases.map((c, i) => {
    const x = (i - 2) * 2.2;
    const body = rigidBody.create(world, {
      shape: cube,
      motionType: c.motionType,
      objectLayer: c.layer,
      position: [x, 3.5, 0],
      gravityFactor: c.gravityFactor,
      allowedDegreesOfFreedom: c.allowedDegreesOfFreedom,
    });
    stage.view(world, body, { color: i === 4 ? 0x7bd88f : 0xff6b6b });
    if (!stage.preview) stage.label(c.label, () => [x, 4.4, 0]);
    return body.id;
  });

  // Every few seconds all five go back up to 3.5 m.
  stage.every(3500, () => {
    for (const id of ids) {
      const body = rigidBody.get(world, id)!;
      if (body.motionType === MotionType.STATIC) continue;
      rigidBody.setPosition(world, body, [body.position[0], 3.5, 0], true);
      rigidBody.setLinearVelocity(world, body, [0, 0, 0]);
    }
  });

  stage.tick((dt) => updateWorld(world, undefined, dt));
  stage.say('world gravity is on for all five; only one of them is a free dynamic body');
  return stage.dispose;
};

export default mount;
