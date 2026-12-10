// A dynamic triangle-mesh cup with overridden mass properties catches falling balls
import { box, MotionType, massProperties, rigidBody, sphere, triangleMesh, updateWorld } from 'crashcat';
import { quat } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [5, 5, 8], target: [0, 1, 0] });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [6, 0.5, 6] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
    friction: 0.5,
  });
  stage.view(world, floor, { color: 0xc7cbd4 });

  // An open box: a floor and four walls, with no lid. Vertices 0-3 are the bottom, 4-7 the rim.
  const cup = triangleMesh.create({
    positions: [-1, -1, -1, 1, -1, -1, 1, -1, 1, -1, -1, 1, -1, 1, -1, 1, 1, -1, 1, 1, 1, -1, 1, 1],
    indices: [0, 2, 1, 0, 3, 2, 0, 1, 5, 0, 5, 4, 1, 2, 6, 1, 6, 5, 2, 3, 7, 2, 7, 6, 3, 0, 4, 3, 4, 7],
  });
  // A mesh has no volume, so the mass and inertia are given: those of a solid 2 m box.
  const cupMass = massProperties.create();
  massProperties.setMassAndInertiaOfSolidBox(cupMass, [2, 2, 2], 300);

  const cupBody = rigidBody.create(world, {
    shape: cup,
    motionType: MotionType.DYNAMIC,
    objectLayer: MOVING,
    position: [0, 1, 0],
    massPropertiesOverride: cupMass,
    friction: 0.6,
  });
  stage.view(world, cupBody, { color: 0xffb347 });
  const cupId = cupBody.id;

  const marble = sphere.create({ radius: 0.28 });
  const live: number[] = [];
  stage.every(stage.preview ? 420 : 350, () => {
    const b = rigidBody.create(world, {
      shape: marble,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [(Math.random() - 0.5) * 1.2, 5.5, (Math.random() - 0.5) * 1.2],
      restitution: 0.4,
    });
    stage.view(world, b, { color: 0x6c8cff });
    live.push(b.id);
    if (live.length > 22) {
      const old = rigidBody.get(world, live.shift()!);
      if (old) rigidBody.remove(world, old);
    }
  });

  // Every few seconds a bump knocks the cup over so the marbles spill, then it is set upright again.
  stage.every(7000, () => {
    const c = rigidBody.get(world, cupId)!;
    rigidBody.setTransform(world, c, [0, 1.2, 0], quat.create(), true);
    rigidBody.setLinearVelocity(world, c, [0, 0, 0]);
    rigidBody.setAngularVelocity(world, c, [0, 0, 0]);
  });
  stage.every(5000, () => rigidBody.addImpulseAtPosition(world, rigidBody.get(world, cupId)!, [900, 0, 200], [0, 2, 0]));

  stage.tick((dt) => updateWorld(world, undefined, dt));
  stage.say(stage.preview ? 'dynamic triangleMesh + massPropertiesOverride' : 'a dynamic triangle mesh: collides slowly and can tunnel, so prefer hulls or compounds');
  return stage.dispose;
};

export default mount;
