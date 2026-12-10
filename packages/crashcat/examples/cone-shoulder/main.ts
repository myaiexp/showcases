// Cone constraint: the arm's twist axis stays inside a cone whose half angle changes
import {
  box,
  capsule,
  coneConstraint,
  ConstraintSpace,
  MotionType,
  rigidBody,
  sphere,
  updateWorld,
} from 'crashcat';
import * as THREE from 'three';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 3, 10], target: [0, 3, 0], spin: 0.1, hint: 'Drag the slider to change the half cone angle; the arm is flicked every second.' });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [6, 0.5, 6] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
  });
  stage.view(world, floor, { color: 0xb9bec9 });
  const shoulder = rigidBody.create(world, {
    shape: sphere.create({ radius: 0.35 }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, 6, 0],
    collisionGroups: 0, // the stand overlaps the moving body, so it takes no part in collisions
  });
  stage.view(world, shoulder, { color: 0x8a8f9c });
  // A capsule hanging straight down, 3 m long; its twist axis points down.
  const arm = rigidBody.create(world, {
    shape: capsule.create({ halfHeightOfCylinder: 1.2, radius: 0.3 }),
    motionType: MotionType.DYNAMIC,
    objectLayer: MOVING,
    position: [0, 4.5, 0],
    angularDamping: 0.3,
  });
  stage.view(world, arm, { color: 0xffb347 });

  const cone = coneConstraint.create(world, {
    bodyIdA: shoulder.id,
    bodyIdB: arm.id,
    pointA: [0, 6, 0],
    pointB: [0, 6, 0],
    twistAxisA: [0, -1, 0],
    twistAxisB: [0, -1, 0],
    halfConeAngle: 0.5,
    space: ConstraintSpace.WORLD,
  });

  // The cone as a see-through guide, 4.5 m deep, apex at the shoulder.
  const depth = 4.5;
  const guide = stage.add(
    new THREE.Mesh(
      new THREE.ConeGeometry(1, 1, 32, 1, true),
      new THREE.MeshBasicMaterial({ color: 0x4dd0e1, wireframe: true, transparent: true, opacity: 0.35 }),
    ),
  );
  const showCone = (): void => {
    const r = Math.tan(coneConstraint.getHalfConeAngle(cone)) * depth;
    guide.scale.set(r, depth, r);
    guide.position.set(0, 6 - depth / 2, 0);
  };
  showCone();

  const slider = stage.slider('half cone angle (rad)', {
    min: 0.05, max: 1.4, step: 0.05, value: 0.5,
    onInput: (v) => { coneConstraint.setHalfConeAngle(cone, v); showCone(); },
  });
  const flick = (): void => {
    const a = Math.random() * Math.PI * 2;
    rigidBody.setAngularVelocity(world, arm, [Math.cos(a) * 6, 0, Math.sin(a) * 6]);
  };
  stage.every(1100, flick);
  // In a card the cone also breathes open and shut.
  stage.tick((dt, t) => {
    updateWorld(world, undefined, dt);
    if (stage.preview) {
      coneConstraint.setHalfConeAngle(cone, 0.55 + 0.4 * Math.sin(t * 0.8));
      showCone();
    }
    slider?.set(coneConstraint.getHalfConeAngle(cone));
    stage.say(`half cone angle ${((coneConstraint.getHalfConeAngle(cone) * 180) / Math.PI).toFixed(0)} degrees`);
  });
  return stage.dispose;
};

export default mount;
