// estimateCollisionResponse: predict post-impact velocities from a contact
// before the solver runs
import {
  box,
  createCollisionEstimationResult,
  estimateCollisionResponse,
  type Listener,
  MotionType,
  type RigidBody,
  rigidBody,
  sphere,
  updateWorld,
} from 'crashcat';
import type { Vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { arrow } from '../../shared/marks.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 5, 9], target: [0, 0.5, 0], spin: 0 });
  const { world, MOVING } = quickWorld([0, 0, 0]);

  const crate = rigidBody.create(world, { shape: box.create({ halfExtents: [0.6, 0.6, 0.6] }), motionType: MotionType.DYNAMIC, objectLayer: MOVING, position: [-5, 0.6, 0], restitution: 0.5, angularDamping: 0 });
  const ball = rigidBody.create(world, { shape: sphere.create({ radius: 0.6 }), motionType: MotionType.DYNAMIC, objectLayer: MOVING, position: [5, 0.6, 0.5], restitution: 0.5, angularDamping: 0 });
  stage.view(world, crate, { color: 0xffb347 });
  stage.view(world, ball, { color: 0x6c8cff });

  const predicted = [arrow(stage, 0xffe066), arrow(stage, 0xffe066)];
  const actual = [arrow(stage, 0xffffff), arrow(stage, 0xffffff)];
  const result = createCollisionEstimationResult();
  const bodies: [RigidBody, RigidBody] = [crate, ball];
  let showFor = 0;
  let checkAt = Infinity;
  let clock = 0;

  // onContactAdded runs after collision detection and before the solver, so velocities are still pre-impact.
  const listener: Listener = {
    onContactAdded: (bodyA, bodyB, manifold, settings) => {
      if (showFor > 0) return;
      estimateCollisionResponse(result, bodyA, bodyB, manifold, settings.combinedFriction, settings.combinedRestitution);
      const first = [result.linearVelocity1, result.linearVelocity2];
      [bodyA, bodyB].forEach((body, k) => {
        const i = body.id === crate.id ? 0 : 1; // arrows are indexed crate, ball
        const v = first[k]!;
        const speed = Math.hypot(v[0], v[1], v[2]);
        predicted[i]!.set([...body.position], speed > 1e-6 ? [v[0] / speed, v[1] / speed, v[2] / speed] : [1, 0, 0], speed * 0.4);
      });
      showFor = 2.5;
      checkAt = clock + 0.12;
    },
  };

  const launch = (): void => {
    rigidBody.setTransform(world, crate, [-5, 0.6, 0], [0, 0, 0, 1], true);
    rigidBody.setTransform(world, ball, [5, 0.6, 0.5 + Math.random() * 0.5], [0, 0, 0, 1], true);
    rigidBody.setLinearVelocity(world, crate, [5, 0, 0]);
    rigidBody.setLinearVelocity(world, ball, [-3, 0, 0]);
    rigidBody.setAngularVelocity(world, crate, [0, 0, 0]);
    rigidBody.setAngularVelocity(world, ball, [0, 0, 0]);
    for (const a of [...predicted, ...actual]) a.set([0, 0, 0], [1, 0, 0], 0);
  };
  launch();
  stage.every(5000, launch);

  stage.tick((dt) => {
    clock += dt;
    updateWorld(world, listener, dt);
    if (showFor > 0) showFor -= dt;
    if (clock > checkAt) {
      checkAt = Infinity;
      bodies.forEach((body, i) => {
        const v: Vec3 = [...body.motionProperties.linearVelocity];
        const speed = Math.hypot(...v);
        actual[i]!.set([body.position[0], body.position[1] + 0.9, body.position[2]], speed > 1e-6 ? [v[0] / speed, v[1] / speed, v[2] / speed] : [1, 0, 0], speed * 0.4);
      });
    }
    stage.say(showFor > 0 ? 'yellow: estimated by estimateCollisionResponse   white: measured after the solver' : 'flying towards each other');
  });
  return stage.dispose;
};

export default mount;
