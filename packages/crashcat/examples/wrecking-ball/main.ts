// Wrecking ball: a heavy ball on a cable swings into a brick wall
import * as THREE from 'three';
import { box, distanceConstraint, MotionType, rigidBody, sphere, updateWorld, type World } from 'crashcat';
import type { Vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const PIVOT: Vec3 = [0, 8, -0.5];
const LENGTH = 5.5;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [11, 6, 9],
    target: [0, 3, 0],
    spin: 0.06,
    hint: 'Pick the swing angle and let go; drag to orbit.',
  });
  const cols = stage.preview ? 6 : 9;
  const rows = stage.preview ? 7 : 9;
  const rope = stage.add(
    new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xc9ced8 })),
  );

  let world: World;
  let ball = -1;
  let angle = (65 * Math.PI) / 180;

  // Each swing builds a fresh world: ground, crane arm, wall, then the ball pulled back by `angle`.
  const build = (): void => {
    stage.clearViews();
    const q = quickWorld();
    world = q.world;
    const ground = rigidBody.create(world, {
      shape: box.create({ halfExtents: [12, 0.5, 12] }),
      motionType: MotionType.STATIC,
      objectLayer: q.STATIC,
      position: [0, -0.5, 0],
    });
    stage.view(world, ground, { color: 0x8a8f9c });
    const arm = rigidBody.create(world, {
      shape: box.create({ halfExtents: [0.25, 0.25, 3] }),
      motionType: MotionType.STATIC,
      objectLayer: q.STATIC,
      position: [PIVOT[0], PIVOT[1] + 0.25, PIVOT[2] - 2.5],
    });
    stage.view(world, arm, { color: 0xffb347 });

    // A running bond wall: every other row is offset by half a brick.
    const brick = box.create({ halfExtents: [0.5, 0.25, 0.25] });
    const half = box.create({ halfExtents: [0.25, 0.25, 0.25] });
    for (let r = 0; r < rows; r++) {
      const offset = r % 2 ? 0.5 : 0;
      for (let c = 0; c < cols; c++) {
        const x = (c - (cols - 1) / 2) + offset;
        const last = r % 2 === 1 && c === cols - 1;
        const body = rigidBody.create(world, {
          shape: last ? half : brick,
          motionType: MotionType.DYNAMIC,
          objectLayer: q.MOVING,
          position: [last ? x - 0.25 : x, 0.25 + r * 0.5, 0],
          friction: 0.6,
        });
        stage.view(world, body, { color: r % 2 ? 0xc0583f : 0xd2694b });
      }
    }

    // One distance constraint is the cable: it keeps the ball's top LENGTH metres from the pivot.
    const top: Vec3 = [PIVOT[0], PIVOT[1] - Math.cos(angle) * LENGTH, PIVOT[2] + Math.sin(angle) * LENGTH];
    const wreck = rigidBody.create(world, {
      shape: sphere.create({ radius: 0.8, density: 8000 }),
      motionType: MotionType.DYNAMIC,
      objectLayer: q.MOVING,
      position: [top[0], top[1] - Math.cos(angle) * 0.8, top[2] + Math.sin(angle) * 0.8],
    });
    stage.view(world, wreck, { color: 0x3a3f4a });
    distanceConstraint.create(world, { bodyIdA: arm.id, bodyIdB: wreck.id, pointA: PIVOT, pointB: top });
    ball = wreck.id;
    stage.say(`${rows * cols} bricks and a 17 t ball on a 5.5 m cable, pulled back ${Math.round((angle * 180) / Math.PI)}°`);
  };

  stage.slider('Swing angle', { min: 40, max: 85, step: 5, value: 65, onInput: (v) => (angle = (v * Math.PI) / 180) });
  stage.button('Let go', build);
  build();
  if (stage.preview) stage.every(9000, build);

  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    const body = rigidBody.get(world, ball)!;
    rope.geometry.setFromPoints([new THREE.Vector3(...PIVOT), new THREE.Vector3(...body.position)]);
  });
  return stage.dispose;
};

export default mount;
