// The same impulse on spheres of density 100, 1000 and 8000
import { box, MotionType, rigidBody, sphere, updateWorld } from 'crashcat';
import { quat } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 7, 8.5], target: [0, 0.3, 0], spin: 0 });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [7, 0.5, 4.5] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
    friction: 0,
  });
  stage.view(world, floor, { color: 0xc7cbd4 });

  const densities = [100, 1000, 8000];
  const lanes = [-2.8, 0, 2.8];
  const colors = [0x7bd88f, 0xffb347, 0xff6b6b];
  const labels: string[] = [];
  const ids = densities.map((density, i) => {
    // Mass is computed from the shape: density (kg/m³) times volume.
    const body = rigidBody.create(world, {
      shape: sphere.create({ radius: 0.7, density }),
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [-5.5, 0.7, lanes[i]!],
      friction: 0,
      linearDamping: 0,
    });
    labels.push(`${density} kg/m³ = ${(1 / body.motionProperties.invMass).toFixed(0)} kg`);
    stage.view(world, body, { color: colors[i] });
    return body.id;
  });

  const kick = (): void => {
    ids.forEach((id, i) => {
      const b = rigidBody.get(world, id)!;
      rigidBody.setTransform(world, b, [-5.5, 0.7, lanes[i]!], quat.create(), true);
      rigidBody.setLinearVelocity(world, b, [0, 0, 0]);
      rigidBody.setAngularVelocity(world, b, [0, 0, 0]);
      rigidBody.addImpulse(world, b, [3000, 0, 0]); // the same impulse for all three
    });
  };
  kick();
  stage.every(3600, kick);

  stage.tick((dt) => updateWorld(world, undefined, dt));
  stage.say(stage.preview ? 'same impulse, different mass' : `same impulse of 3000 N·s   ${labels.join('   ')}`);
  return stage.dispose;
};

export default mount;
