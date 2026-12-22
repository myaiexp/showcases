// World gravity: the gravity vector turns round a glass box
// and its contents slosh after it
import * as THREE from 'three';
import { box, capsule, MotionType, rigidBody, sphere, updateWorld } from 'crashcat';
import type { Vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

type Mode = 'turning' | 'down' | 'sideways' | 'up' | 'off';
/** Gravity in the modes that hold it still. With gravity off, the world ignores the vector. */
const FIXED: Record<Exclude<Mode, 'turning'>, Vec3> = { down: [0, -9.81, 0], sideways: [9.81, 0, 0], up: [0, 9.81, 0], off: [0, -9.81, 0] };

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [6, 4.5, 8], target: [0, 0, 0], spin: 0, hint: 'Pick a gravity, or let it turn; drag to orbit.' });
  const { world, MOVING, STATIC } = quickWorld();

  // Six static walls make a closed 4 m box.
  const walls: [Vec3, Vec3][] = [
    [[2.1, 0.1, 2.1], [0, -2, 0]],
    [[2.1, 0.1, 2.1], [0, 2, 0]],
    [[0.1, 2.1, 2.1], [-2, 0, 0]],
    [[0.1, 2.1, 2.1], [2, 0, 0]],
    [[2.1, 2.1, 0.1], [0, 0, -2]],
    [[2.1, 2.1, 0.1], [0, 0, 2]],
  ];
  walls.forEach(([halfExtents, position], i) => {
    const wall = rigidBody.create(world, { shape: box.create({ halfExtents }), motionType: MotionType.STATIC, objectLayer: STATIC, position });
    // The front walls are drawn see-through so the contents show.
    stage.view(world, wall, i === 0 ? { color: 0x8a8f9c } : { color: 0x9fe8ff, opacity: 0.12 });
  });

  // Gravity changes don't wake sleeping bodies, so these never sleep.
  const shapes = [box.create({ halfExtents: [0.2, 0.2, 0.2] }), sphere.create({ radius: 0.22 }), capsule.create({ halfHeightOfCylinder: 0.15, radius: 0.15 })];
  for (let i = 0; i < (stage.preview ? 40 : 70); i++) {
    const body = rigidBody.create(world, {
      shape: shapes[i % 3]!,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [((i % 5) - 2) * 0.6, -1.5 + Math.floor(i / 25) * 0.5, ((Math.floor(i / 5) % 5) - 2) * 0.6],
      allowSleeping: false,
    });
    stage.view(world, body);
  }

  const arrow = stage.add(new THREE.ArrowHelper(new THREE.Vector3(0, -1, 0), new THREE.Vector3(0, 0, 0), 1.6, 0xffe066, 0.4, 0.25));
  let mode: Mode = 'turning';
  stage.select<Mode>('Gravity', {
    options: [
      { value: 'turning', label: 'turning round' },
      { value: 'down', label: 'down' },
      { value: 'sideways', label: 'sideways (+x)' },
      { value: 'up', label: 'up' },
      { value: 'off', label: 'gravityEnabled = false' },
    ],
    value: 'turning',
    onChange: (v) => (mode = v),
  });

  stage.tick((dt, t) => {
    const g: Vec3 = mode === 'turning' ? [Math.sin(t * 0.7) * 9.81, -Math.cos(t * 0.7) * 9.81, 0] : FIXED[mode];
    world.settings.gravity = g;
    world.settings.gravityEnabled = mode !== 'off';
    arrow.visible = mode !== 'off';
    arrow.setDirection(new THREE.Vector3(...g).normalize());
    updateWorld(world, undefined, dt);
    stage.say(mode === 'off' ? 'gravityEnabled: false' : `gravity [${g.map((v) => v.toFixed(1)).join(', ')}] m/s²`);
  });
  return stage.dispose;
};

export default mount;
