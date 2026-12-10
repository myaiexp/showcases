// Domino spiral: dominoes fall asleep standing, then wake one by one as the wave winds outwards
import { box, MotionType, rigidBody, updateWorld } from 'crashcat';
import { quat, type Quat, type Vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 11, 9],
    target: [0, 0, 0],
    spin: 0.07,
    hint: 'Push the first domino; reset stands them all back up. Drag to orbit.',
  });
  const { world, MOVING, STATIC } = quickWorld();
  const ground = rigidBody.create(world, {
    shape: box.create({ halfExtents: [8, 0.5, 8] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
  });
  stage.view(world, ground, { color: 0xd9d4c7 });

  // An Archimedean spiral (radius grows 1 m per turn), walked in steps of 0.42 m along the curve.
  const outer = stage.preview ? 3.4 : 5.6;
  const domino = box.create({ halfExtents: [0.07, 0.42, 0.22], convexRadius: 0.02 });
  const placed: { id: number; position: Vec3; quaternion: Quat }[] = [];
  for (let phi = 0; ; ) {
    const r = 1 + phi / (2 * Math.PI);
    if (r > outer) break;
    const k = 1 / (2 * Math.PI); // dr/dphi
    const tangent: Vec3 = [k * Math.cos(phi) - r * Math.sin(phi), 0, k * Math.sin(phi) + r * Math.cos(phi)];
    // Turn the domino about y so its thin x axis points along the path.
    const q = quat.setAxisAngle(quat.create(), [0, 1, 0], Math.atan2(-tangent[2], tangent[0]));
    const position: Vec3 = [r * Math.cos(phi), 0.42, r * Math.sin(phi)];
    const body = rigidBody.create(world, {
      shape: domino,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position,
      quaternion: q,
      friction: 0.5,
    });
    const hue = placed.length / 200;
    stage.view(world, body, { color: `hsl(${Math.round(hue * 360) % 360}, 75%, 60%)` });
    placed.push({ id: body.id, position, quaternion: q });
    phi += 0.42 / Math.hypot(1 / (2 * Math.PI), r);
  }

  // Standing dominoes fall asleep after half a second at rest and cost nothing until the wave
  // reaches them; a contact from a falling neighbour wakes each one.
  const push = (): void => {
    const first = rigidBody.get(world, placed[0]!.id)!;
    const ahead = placed[1]!.position;
    const dir: Vec3 = [ahead[0] - first.position[0], 0, ahead[2] - first.position[2]];
    const len = Math.hypot(dir[0], dir[2]);
    // An impulse at the top edge tips it over; impulses wake a sleeping body.
    rigidBody.addImpulseAtPosition(world, first, [(dir[0] / len) * 30, 0, (dir[2] / len) * 30], [
      first.position[0],
      0.8,
      first.position[2],
    ]);
  };
  const reset = (): void => {
    for (const p of placed) {
      const body = rigidBody.get(world, p.id)!;
      rigidBody.setTransform(world, body, p.position, p.quaternion, true);
      rigidBody.setLinearVelocity(world, body, [0, 0, 0]);
      rigidBody.setAngularVelocity(world, body, [0, 0, 0]);
    }
  };
  stage.button('Push', push);
  stage.button('Reset', reset);
  if (stage.preview) {
    stage.after(600, push);
    stage.every(15000, () => {
      reset();
      stage.after(600, push);
    });
  }

  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    let awake = 0;
    for (const p of placed) if (!rigidBody.get(world, p.id)!.sleeping) awake++;
    stage.say(`${placed.length} dominoes, ${awake} awake`);
  });
  return stage.dispose;
};

export default mount;
