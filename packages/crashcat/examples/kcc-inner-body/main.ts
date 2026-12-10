// KCC inner rigid body: kcc.add makes the character visible to raycasts
// and dynamic bodies
import {
  box,
  capsule,
  castRay,
  CastRayStatus,
  createClosestCastRayCollector,
  createDefaultCastRaySettings,
  filter,
  kcc,
  MotionType,
  rigidBody,
  sphere,
  updateWorld,
} from 'crashcat';
import type { Vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { ghost, segment } from '../../shared/marks.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 5, 13], target: [0, 1.5, 0], spin: 0 });
  const { world, MOVING, STATIC } = quickWorld();

  const solid = (halfExtents: Vec3, position: Vec3, color: number): void => {
    stage.view(world, rigidBody.create(world, { shape: box.create({ halfExtents }), motionType: MotionType.STATIC, objectLayer: STATIC, position }), { color });
  };
  solid([10, 0.5, 5], [0, -0.5, 0], 0xb9bec9);
  solid([0.4, 0.6, 0.4], [-8, 0.6, 0], 0x8a8f9c); // the turret
  solid([0.2, 0.2, 0.5], [-7.5, 1.2, 0], 0xff6b6b);

  // The inner body is a kinematic body that follows the character; its shape and object layer are chosen here.
  const shape = capsule.create({ halfHeightOfCylinder: 0.5, radius: 0.35 });
  const character = kcc.create(
    { shape, shapeOffset: [0, 0.85, 0], innerRigidBody: { shape, objectLayer: MOVING } },
    [-3, 0, 0],
    [0, 0, 0, 1],
  );
  kcc.add(world, character);
  const mesh = ghost(stage, shape, 0xffe066, 1);

  const updateSettings = kcc.createDefaultUpdateSettings();
  const queryFilter = filter.create(world.settings.layers);
  const gravity: Vec3 = [0, -9.81, 0];
  const collector = createClosestCastRayCollector();
  const raySettings = createDefaultCastRaySettings();
  const beam = segment(stage, 0xff6b6b, 0.04);
  const eye: Vec3 = [-7.5, 1.2, 0];

  // Balls rain on the character and bounce off the inner body.
  const ball = sphere.create({ radius: 0.25 });
  stage.every(450, () => {
    const body = rigidBody.create(world, {
      shape: ball,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [character.position[0] + (Math.random() - 0.5) * 0.5, 6, (Math.random() - 0.5) * 0.4],
      restitution: 0.6,
    });
    stage.view(world, body, { color: 0x6c8cff });
    stage.after(3500, () => rigidBody.remove(world, body));
  });

  let direction = 1;
  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    if (character.position[0] > 4) direction = -1;
    if (character.position[0] < -4) direction = 1;
    const v = character.linearVelocity;
    v[0] = direction * 2;
    v[2] = 0;
    if (kcc.isSupported(character)) v[1] = 0;
    else v[1] += gravity[1] * dt;
    kcc.update(world, character, dt, gravity, updateSettings, undefined, queryFilter);
    // update() moves the inner body along with the character.
    mesh.position.set(character.position[0], character.position[1] + 0.85, character.position[2]);

    // The turret aims at the character's chest. A plain KCC would be invisible to this ray.
    const target: Vec3 = [character.position[0], 1.0, character.position[2]];
    const d: Vec3 = [target[0] - eye[0], target[1] - eye[1], target[2] - eye[2]];
    const len = Math.hypot(...d);
    const dir: Vec3 = [d[0] / len, d[1] / len, d[2] / len];
    collector.reset();
    castRay(world, collector, raySettings, eye, dir, len + 2, queryFilter);
    const hit = collector.hit;
    const hitting = hit.status === CastRayStatus.COLLIDING;
    const hitCharacter = hitting && hit.bodyIdB === character.innerRigidBodyId;
    const distance = hitting ? hit.fraction * (len + 2) : len + 2;
    beam.set(eye, [eye[0] + dir[0] * distance, eye[1] + dir[1] * distance, eye[2] + dir[2] * distance]);
    stage.say(hitCharacter ? 'the ray hits the character (its inner body)' : 'the ray is blocked by something else');
  });
  return stage.dispose;
};

export default mount;
