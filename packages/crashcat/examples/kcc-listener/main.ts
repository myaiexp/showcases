// KCC CharacterListener: validate contacts, adjust body velocity (conveyor) and watch contacts come and go
import { box, capsule, filter, kcc, MotionType, rigidBody, updateWorld } from 'crashcat';
import type { Vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { ghost } from '../../shared/marks.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [2, 5, 11], target: [2, 0.8, 0], spin: 0 });
  const { world, STATIC } = quickWorld();

  const names = new Map<number, string>();
  const solid = (name: string, halfExtents: Vec3, position: Vec3, color: number, opacity = 1) => {
    const body = rigidBody.create(world, { shape: box.create({ halfExtents }), motionType: MotionType.STATIC, objectLayer: STATIC, position });
    stage.view(world, body, { color, opacity });
    names.set(body.id, name);
    body.userData = name;
    return body;
  };
  solid('floor', [11, 0.5, 4], [2, -0.5, 0], 0xb9bec9);
  solid('ghost wall', [0.15, 1.2, 2], [-1.5, 1.2, 0], 0xb48cff, 0.4);
  // The conveyor top is a hair above the floor, so the character never meets a step or a side wall.
  solid('conveyor', [2.5, 0.5, 1.5], [4, -0.48, 0], 0xffb347);

  const shape = capsule.create({ halfHeightOfCylinder: 0.5, radius: 0.35 });
  const start: Vec3 = [-6, 0, 0];
  const character = kcc.create({ shape, shapeOffset: [0, 0.85, 0] }, start, [0, 0, 0, 1]);
  const mesh = ghost(stage, shape, 0xffe066, 1);

  const events: string[] = [];
  const log = (line: string): void => {
    events.unshift(line);
    events.length = Math.min(events.length, 3);
  };
  const listener: kcc.CharacterListener = {
    // false: the contact never happens, the character walks through the ghost wall.
    onContactValidate: (_c, body) => body.userData !== 'ghost wall',
    // The conveyor body is treated as moving 3 m/s along +x; the character standing on it is carried.
    onAdjustBodyVelocity: (_c, body, linearVelocity) => {
      if (body.userData === 'conveyor') linearVelocity[0] = 3;
    },
    onContactAdded: (_c, body) => log(`added: ${body.userData ?? body.id}`),
    onContactRemoved: (_c, bodyId) => log(`removed: ${names.get(bodyId) ?? '?'}`),
  };

  const updateSettings = kcc.createDefaultUpdateSettings();
  const queryFilter = filter.create(world.settings.layers);
  const gravity: Vec3 = [0, -9.81, 0];
  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    const v = character.linearVelocity;
    v[0] = 2;
    v[2] = 0;
    if (kcc.isSupported(character)) {
      v[1] = 0;
      v[0] += character.ground.velocity[0]; // ride the conveyor
    } else v[1] += gravity[1] * dt;
    kcc.update(world, character, dt, gravity, updateSettings, listener, queryFilter);
    if (character.position[0] > 10.5) kcc.setPosition(world, character, start);
    mesh.position.set(character.position[0], character.position[1] + 0.85, character.position[2]);
    stage.say(events.join('   ') || 'walking...');
  });
  return stage.dispose;
};

export default mount;
