// KCC pushing: maxStrength caps the force a character can put into the bodies it walks into
import { box, capsule, filter, kcc, MotionType, rigidBody, updateWorld } from 'crashcat';
import type { Vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { ghost } from '../../shared/marks.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [2, 7, 13], target: [2, 0.5, 0], spin: 0, hint: 'Raise maxStrength and the heavier crates start to move.' });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [12, 0.5, 7] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [2, -0.5, 0],
  });
  stage.view(world, floor, { color: 0xb9bec9 });

  const shape = capsule.create({ halfHeightOfCylinder: 0.5, radius: 0.35 });
  const lanes = [
    { z: -3.5, density: 30, color: 0x7bd88f },
    { z: 0, density: 300, color: 0xffe066 },
    { z: 3.5, density: 1500, color: 0xff6b6b },
  ].map((lane) => {
    const crate = rigidBody.create(world, {
      shape: box.create({ halfExtents: [0.5, 0.5, 0.5], density: lane.density }),
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [1, 0.5, lane.z],
      friction: 0.5,
    });
    stage.view(world, crate, { color: lane.color });
    const start: Vec3 = [-4, 0, lane.z];
    const character = kcc.create({ shape, shapeOffset: [0, 0.85, 0], mass: 70, maxStrength: 1500 }, start, [0, 0, 0, 1]);
    return { ...lane, crate, character, start, home: [1, 0.5, lane.z] as Vec3, mesh: ghost(stage, shape, 0x4dd0e1, 1) };
  });

  const updateSettings = kcc.createDefaultUpdateSettings();
  const queryFilter = filter.create(world.settings.layers);
  const gravity: Vec3 = [0, -9.81, 0];
  const slider = stage.slider('maxStrength (N)', {
    min: 100, max: 20000, step: 100, value: 1500,
    onInput: (v) => { for (const lane of lanes) lane.character.maxStrength = v; },
  });
  void slider;
  stage.every(7000, () => {
    for (const lane of lanes) {
      kcc.setPosition(world, lane.character, lane.start);
      lane.character.linearVelocity.fill(0);
      rigidBody.setTransform(world, lane.crate, lane.home, [0, 0, 0, 1], true);
      rigidBody.setLinearVelocity(world, lane.crate, [0, 0, 0]);
      rigidBody.setAngularVelocity(world, lane.crate, [0, 0, 0]);
    }
  });

  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    for (const { character, mesh } of lanes) {
      const v = character.linearVelocity;
      v[0] = 2.5;
      v[2] = 0;
      if (kcc.isSupported(character)) v[1] = 0;
      else v[1] += gravity[1] * dt;
      kcc.update(world, character, dt, gravity, updateSettings, undefined, queryFilter);
      mesh.position.set(character.position[0], character.position[1] + 0.85, character.position[2]);
    }
    stage.say(`crates of ${lanes.map((l) => Math.round(l.crate.massProperties.mass)).join(' / ')} kg`);
  });
  return stage.dispose;
};

export default mount;
