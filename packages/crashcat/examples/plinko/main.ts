// Plinko board: balls locked to a plane bounce through pegs
// and pile into a bell curve
import { box, cylinder, dof, MotionType, rigidBody, sphere, updateWorld } from 'crashcat';
import { quat } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 4.6, 12.5],
    target: [0, 4.4, 0],
    spin: 0,
    hint: 'Balls drop from the top centre; the bins fill with a binomial bell curve. Drag to orbit.',
  });
  const { world, MOVING, STATIC } = quickWorld();
  const wall = (halfExtents: [number, number, number], position: [number, number, number], color = 0x5b6270): void => {
    const body = rigidBody.create(world, {
      shape: box.create({ halfExtents }),
      motionType: MotionType.STATIC,
      objectLayer: STATIC,
      position,
    });
    stage.view(world, body, { color });
  };

  // Back panel, floor, sides and the bin dividers.
  wall([4.3, 5, 0.1], [0, 4.6, -0.35], 0x2a2f3b);
  wall([4.3, 0.15, 0.3], [0, -0.15, 0]);
  wall([0.15, 5, 0.3], [-4.3, 4.6, 0]);
  wall([0.15, 5, 0.3], [4.3, 4.6, 0]);
  for (let i = -6; i <= 6; i++) wall([0.04, 0.9, 0.3], [i * 0.6, 0.9, 0], 0x9aa3b5);

  // Triangular rows of pegs: cylinders turned so their axis points out of the board.
  const peg = cylinder.create({ halfHeight: 0.3, radius: 0.07 });
  const facing = quat.setAxisAngle(quat.create(), [1, 0, 0], Math.PI / 2);
  for (let row = 0; row < 11; row++) {
    for (let k = 0; k <= row + 1; k++) {
      const body = rigidBody.create(world, {
        shape: peg,
        motionType: MotionType.STATIC,
        objectLayer: STATIC,
        position: [(k - (row + 1) / 2) * 0.6, 8.6 - row * 0.6, 0],
        quaternion: facing,
        restitution: 0.4,
      });
      stage.view(world, body, { color: 0xffe066 });
    }
  }

  // Balls may only move in x and y and spin about z: a 2D game in a 3D engine.
  const ball = sphere.create({ radius: 0.17 });
  const PLANE = dof(true, true, false, false, false, true);
  const max = stage.preview ? 90 : 220;
  const live: number[] = [];
  let dropped = 0;
  stage.every(stage.preview ? 160 : 110, () => {
    if (live.length >= max) {
      // Full: clear the board and start again.
      for (const id of live.splice(0)) rigidBody.remove(world, rigidBody.get(world, id)!);
    }
    const body = rigidBody.create(world, {
      shape: ball,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [(Math.random() - 0.5) * 0.1, 9.6, 0],
      allowedDegreesOfFreedom: PLANE,
      restitution: 0.3,
      friction: 0.1,
    });
    stage.view(world, body, { color: `hsl(${(dropped * 37) % 360}, 80%, 62%)` });
    live.push(body.id);
    dropped++;
  });

  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    stage.say(`${live.length} balls on the board, ${dropped} dropped`);
  });
  return stage.dispose;
};

export default mount;
