// KCC setShape: a crouch capsule and a standing capsule, with standing refused
// under a beam
import { box, capsule, filter, kcc, MotionType, rigidBody, updateWorld } from 'crashcat';
import type { Vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { ghost } from '../../shared/marks.ts';
import { trackKeys } from '../../shared/keys.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 2.5, 14],
    target: [0, 1.2, 0],
    spin: 0,
    hint: 'A and D walk, hold shift or C to crouch. Until a key is pressed the character walks and crouches on its own.',
  });
  const { world, STATIC } = quickWorld();

  const solid = (halfExtents: Vec3, position: Vec3, color: number): void => {
    stage.view(world, rigidBody.create(world, { shape: box.create({ halfExtents }), motionType: MotionType.STATIC, objectLayer: STATIC, position }), { color });
  };
  solid([12, 0.5, 4], [0, -0.5, 0], 0xb9bec9);
  solid([2.5, 0.3, 2], [0, 1.7, 0], 0xff6b6b); // the beam: its underside is 1.4 m up
  solid([0.2, 0.85, 0.2], [-2.5, 0.85, -1.6], 0x8a8f9c);
  solid([0.2, 0.85, 0.2], [2.5, 0.85, -1.6], 0x8a8f9c);

  const standing = capsule.create({ halfHeightOfCylinder: 0.5, radius: 0.35 }); // 1.7 m tall
  const crouched = capsule.create({ halfHeightOfCylinder: 0.15, radius: 0.35 }); // 1.0 m tall
  const character = kcc.create({ shape: standing, shapeOffset: [0, 0.85, 0] }, [-6, 0, 0], [0, 0, 0, 1]);
  const standMesh = ghost(stage, standing, 0xffe066, 1);
  const crouchMesh = ghost(stage, crouched, 0xffe066, 1);
  let isCrouched = false;

  const updateSettings = kcc.createDefaultUpdateSettings();
  const queryFilter = filter.create(world.settings.layers);
  const gravity: Vec3 = [0, -9.81, 0];
  const keys = trackKeys(stage);
  let direction = 1;

  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    const x = character.position[0];
    let walk = keys.x;
    let wantCrouch = keys.crouch;
    if (!keys.used) {
      // Crouch for the walk through the beam's zone, ask to stand once past it.
      if (x > 6) direction = -1;
      if (x < -6) direction = 1;
      walk = direction;
      wantCrouch = Math.abs(x) < 4 || (isCrouched && Math.abs(x) < 4.5);
    }

    // Changing shape: the new shape is tested for penetration first, and refused if it would overlap.
    let blocked = false;
    if (wantCrouch && !isCrouched) {
      kcc.setShape(world, character, crouched, queryFilter, undefined, Infinity);
      character.shapeOffset[1] = 0.5;
      isCrouched = true;
    } else if (!wantCrouch && isCrouched) {
      character.shapeOffset[1] = 0.85;
      if (kcc.setShape(world, character, standing, queryFilter, undefined, 0.05)) isCrouched = false;
      else {
        character.shapeOffset[1] = 0.5;
        blocked = true;
      }
    }

    const speed = isCrouched ? 2 : 4;
    const v = character.linearVelocity;
    v[0] = walk * speed;
    v[2] = 0;
    if (kcc.isSupported(character)) v[1] = 0;
    else v[1] += gravity[1] * dt;
    kcc.update(world, character, dt, gravity, updateSettings, undefined, queryFilter);

    standMesh.visible = !isCrouched;
    crouchMesh.visible = isCrouched;
    for (const m of [standMesh, crouchMesh]) m.position.set(character.position[0], character.position[1] + character.shapeOffset[1], character.position[2]);
    stage.say(blocked ? 'stand up refused: the beam is in the way' : isCrouched ? 'crouched' : 'standing');
  });
  return stage.dispose;
};

export default mount;
