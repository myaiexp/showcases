// The same off-centre hit on a default plank and one with overridden inertia
import { box, MotionType, massProperties, rigidBody, updateWorld } from 'crashcat';
import { quat } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 8, 6], target: [0, 0, 0], spin: 0 });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [5, 0.5, 4.5] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
    friction: 0,
  });
  stage.view(world, floor, { color: 0xc7cbd4 });

  const plankShape = box.create({ halfExtents: [1.8, 0.2, 0.5], density: 200 });
  // Same mass as the plank, but the inertia of a 0.4 m solid box: easy to spin.
  const small = massProperties.create();
  massProperties.setMassAndInertiaOfSolidBox(small, [0.4, 0.4, 0.4], 1);
  massProperties.scaleToMass(small, plankShape.volume * plankShape.density);

  const make = (z: number, color: number, override?: massProperties.MassProperties): number => {
    const body = rigidBody.create(world, {
      shape: plankShape,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [0, 0.2, z],
      friction: 0,
      angularDamping: 0.05,
      massPropertiesOverride: override,
    });
    stage.view(world, body, { color });
    return body.id;
  };
  const normal = make(-2.4, 0x7bd88f);
  const light = make(2.4, 0xff8ad8, small);

  const hit = (): void => {
    for (const [id, z] of [[normal, -2.4], [light, 2.4]] as const) {
      const b = rigidBody.get(world, id)!;
      rigidBody.setTransform(world, b, [0, 0.2, z], quat.create(), true);
      rigidBody.setLinearVelocity(world, b, [0, 0, 0]);
      rigidBody.setAngularVelocity(world, b, [0, 0, 0]);
      rigidBody.addImpulseAtPosition(world, b, [0, 0, 40], [1.6, 0.2, z]);
    }
  };
  hit();
  stage.every(3600, hit);

  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    const w = (id: number): string => rigidBody.get(world, id)!.motionProperties.angularVelocity[1].toFixed(1);
    stage.say(stage.preview ? `spin ${w(normal)}  vs  ${w(light)} rad/s` : `default inertia: ${w(normal)} rad/s   massPropertiesOverride: ${w(light)} rad/s`);
  });
  return stage.dispose;
};

export default mount;
