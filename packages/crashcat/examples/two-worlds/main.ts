// Two worlds side by side: the same throw under Earth gravity
// and under Moon gravity
import { box, MotionType, rigidBody, sphere, updateWorld, type World } from 'crashcat';
import type { Vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 5, 13], target: [0, 2, 0], spin: 0 });

  // Worlds are independent: each has its own settings, bodies and broadphase.
  const make = (gravity: Vec3, offset: number, color: number): { world: World; balls: number[] } => {
    const { world, MOVING, STATIC } = quickWorld(gravity);
    const ground = rigidBody.create(world, { shape: box.create({ halfExtents: [3.2, 0.5, 2] }), motionType: MotionType.STATIC, objectLayer: STATIC, position: [offset, -0.5, 0] });
    stage.view(world, ground, { color });
    const balls: number[] = [];
    for (let i = 0; i < 3; i++) {
      const ball = rigidBody.create(world, { shape: sphere.create({ radius: 0.3 }), motionType: MotionType.DYNAMIC, objectLayer: MOVING, position: [offset - 2.5, 0.3, (i - 1) * 0.9], restitution: 0.5 });
      stage.view(world, ball, { color: [0xff6b6b, 0xffe066, 0x4dd0e1][i] });
      balls.push(ball.id);
    }
    return { world, balls };
  };
  const earth = make([0, -9.81, 0], -3.6, 0x7bd88f);
  const moon = make([0, -1.62, 0], 3.6, 0xc9ced8);
  stage.label('Earth: 9.81 m/s²', () => [-3.6, -0.4, 2.4]);
  stage.label('Moon: 1.62 m/s²', () => [3.6, -0.4, 2.4]);

  // The same throws in both worlds, every few seconds.
  const toss = (): void => {
    for (const [w, offset] of [[earth, -3.6], [moon, 3.6]] as const) {
      w.balls.forEach((id, i) => {
        const b = rigidBody.get(w.world, id)!;
        rigidBody.setPosition(w.world, b, [offset - 2.5, 0.3, (i - 1) * 0.9], true);
        rigidBody.setLinearVelocity(w.world, b, [1.2 + i * 0.3, 5 + i, 0]);
      });
    }
  };
  toss();
  stage.every(7000, toss);

  stage.tick((dt) => {
    updateWorld(earth.world, undefined, dt);
    updateWorld(moon.world, undefined, dt);
  });
  stage.say('two createWorld calls with different gravity, both stepped each frame');
  return stage.dispose;
};

export default mount;
