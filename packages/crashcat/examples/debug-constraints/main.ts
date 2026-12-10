// Debug renderer constraints: pivots, axes and (optionally) limits for hinge, slider and cone constraints
import {
  box,
  capsule,
  coneConstraint,
  ConstraintSpace,
  hingeConstraint,
  MotionType,
  rigidBody,
  sliderConstraint,
  updateWorld,
} from 'crashcat';
import { debugRenderer } from 'crashcat/three';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 4, 14], target: [0, 3, 0], spin: 0, hint: 'drawLimits adds the hinge range, slider range and cone; size scales the markers.' });
  const { world, MOVING, STATIC } = quickWorld();

  const options = debugRenderer.createDefaultOptions();
  options.constraints.enabled = true;
  options.constraints.drawLimits = true;
  options.constraints.size = 1;
  const debug = stage.debug(debugRenderer.init(options));

  rigidBody.create(world, { shape: box.create({ halfExtents: [10, 0.5, 4] }), motionType: MotionType.STATIC, objectLayer: STATIC, position: [0, -0.5, 0] });
  const mountAt = (x: number) =>
    rigidBody.create(world, {
      shape: box.create({ halfExtents: [0.4, 0.2, 0.4] }),
      motionType: MotionType.STATIC,
      objectLayer: STATIC,
      position: [x, 6, 0],
      collisionGroups: 0,
    });

  // 1: a hinge door-like flap with +-60 degrees.
  const a = mountAt(-5);
  const flap = rigidBody.create(world, { shape: box.create({ halfExtents: [0.2, 1.5, 0.5] }), motionType: MotionType.DYNAMIC, objectLayer: MOVING, position: [-5, 4.5, 0] });
  hingeConstraint.create(world, {
    bodyIdA: a.id, bodyIdB: flap.id,
    pointA: [-5, 6, 0], pointB: [-5, 6, 0],
    hingeAxisA: [0, 0, 1], hingeAxisB: [0, 0, 1], normalAxisA: [1, 0, 0], normalAxisB: [1, 0, 0],
    space: ConstraintSpace.WORLD, limitsMin: -1, limitsMax: 1,
  });
  // 2: a slider with a 3 m range.
  const b = mountAt(0);
  const cart = rigidBody.create(world, { shape: box.create({ halfExtents: [0.6, 0.4, 0.6] }), motionType: MotionType.DYNAMIC, objectLayer: MOVING, position: [0, 4.5, 0], gravityFactor: 0 });
  sliderConstraint.create(world, {
    bodyIdA: b.id, bodyIdB: cart.id,
    pointA: [0, 4.5, 0], pointB: [0, 4.5, 0],
    sliderAxisA: [1, 0, 0], sliderAxisB: [1, 0, 0], normalAxisA: [0, 1, 0], normalAxisB: [0, 1, 0],
    space: ConstraintSpace.WORLD, limitsMin: -1.5, limitsMax: 1.5,
  });
  // 3: a cone constraint with a 40 degree half angle.
  const c = mountAt(5);
  const arm = rigidBody.create(world, { shape: capsule.create({ halfHeightOfCylinder: 0.9, radius: 0.25 }), motionType: MotionType.DYNAMIC, objectLayer: MOVING, position: [5, 4.5, 0] });
  coneConstraint.create(world, {
    bodyIdA: c.id, bodyIdB: arm.id,
    pointA: [5, 6, 0], pointB: [5, 6, 0],
    twistAxisA: [0, -1, 0], twistAxisB: [0, -1, 0],
    halfConeAngle: 0.7, space: ConstraintSpace.WORLD,
  });

  stage.every(1500, () => {
    rigidBody.setAngularVelocity(world, flap, [0, 0, (Math.random() - 0.5) * 8]);
    rigidBody.setLinearVelocity(world, cart, [(Math.random() - 0.5) * 8, 0, 0]);
    rigidBody.setAngularVelocity(world, arm, [(Math.random() - 0.5) * 8, 0, (Math.random() - 0.5) * 8]);
  });

  const limits = stage.toggle('drawLimits', { checked: true, onChange: (v) => { debug.options.constraints.drawLimits = v; } });
  stage.slider('size', { min: 0.2, max: 2, step: 0.1, value: 1, onInput: (v) => { debug.options.constraints.size = v; } });
  stage.every(3000, () => {
    if (!stage.preview) return;
    debug.options.constraints.drawLimits = !debug.options.constraints.drawLimits;
    limits?.set(debug.options.constraints.drawLimits);
  });

  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    debugRenderer.update(debug, world);
    stage.say(`constraints.drawLimits = ${debug.options.constraints.drawLimits}, size ${debug.options.constraints.size.toFixed(1)}`);
  });
  return stage.dispose;
};

export default mount;
