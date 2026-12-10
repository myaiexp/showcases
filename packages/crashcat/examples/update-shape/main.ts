// A body swaps its shape in place and updateShape recomputes its mass and bounds
import { box, capsule, cylinder, MotionType, rigidBody, type Shape, sphere, updateWorld } from 'crashcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [4, 4, 8], target: [0, 1, 0] });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [5, 0.5, 5] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
    friction: 0.5,
  });
  stage.view(world, floor, { color: 0xc7cbd4 });

  const forms: { name: string; shape: Shape; color: number }[] = [
    { name: 'box', shape: box.create({ halfExtents: [0.7, 0.7, 0.7] }), color: 0xff6b6b },
    { name: 'sphere', shape: sphere.create({ radius: 1.1 }), color: 0xffb347 },
    { name: 'capsule', shape: capsule.create({ halfHeightOfCylinder: 0.8, radius: 0.5 }), color: 0x7bd88f },
    { name: 'cylinder', shape: cylinder.create({ halfHeight: 0.4, radius: 1.1 }), color: 0x6c8cff },
  ];
  const body = rigidBody.create(world, {
    shape: forms[0]!.shape,
    motionType: MotionType.DYNAMIC,
    objectLayer: MOVING,
    position: [0, 1.5, 0],
    friction: 0.5,
    restitution: 0.3,
  });
  const id = body.id;
  let index = 0;
  stage.view(world, body, { color: forms[0]!.color });

  stage.every(2600, () => {
    index = (index + 1) % forms.length;
    const b = rigidBody.get(world, id)!;
    b.shape = forms[index]!.shape;
    rigidBody.updateShape(world, b); // mass, inertia and the AABB follow the new shape
    rigidBody.addImpulse(world, b, [0, 3 / b.motionProperties.invMass, 0]);
    // Views are built from the shape, so build a fresh one for the new shape.
    stage.clearViews();
    stage.view(world, floor, { color: 0xc7cbd4 });
    stage.view(world, b, { color: forms[index]!.color });
  });

  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    const b = rigidBody.get(world, id)!;
    stage.say(`${forms[index]!.name}: mass ${(1 / b.motionProperties.invMass).toFixed(0)} kg`);
  });
  return stage.dispose;
};

export default mount;
