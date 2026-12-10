// Newton's cradle: five steel balls on V-shaped strings pass momentum along the row
import * as THREE from 'three';
import {
  box,
  distanceConstraint,
  MaterialCombineMode,
  MotionType,
  rigidBody,
  sphere,
  updateWorld,
} from 'crashcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [2.5, 3.2, 8.5],
    target: [0, 2.2, 0],
    spin: 0.05,
    hint: 'Pick how many balls to lift, then release them; drag to orbit.',
  });
  // More solver iterations keep the touching balls from creeping apart.
  const { world, MOVING, STATIC } = quickWorld([0, -9.81, 0], (s) => {
    s.solver.velocityIterations = 20;
  });

  const R = 0.4;
  const TOP = 4.2;
  const SPREAD = 0.9; // the two strings of a ball meet the bar this far in front of and behind it
  const frame = rigidBody.create(world, {
    shape: box.create({ halfExtents: [2.6, 0.08, 1.05] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, TOP, 0],
  });
  stage.view(world, frame, { color: 0x5b6270 });

  // Restitution 1 with MAX combining and no friction: collisions lose (almost) nothing.
  const ballShape = sphere.create({ radius: R, density: 7800 });
  const balls: number[] = [];
  const strings: THREE.Line[] = [];
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 2 * R;
    const ball = rigidBody.create(world, {
      shape: ballShape,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [x, 1.5, 0],
      restitution: 1,
      restitutionCombineMode: MaterialCombineMode.MAX,
      friction: 0,
      linearDamping: 0,
      angularDamping: 0,
      allowSleeping: false,
    });
    stage.view(world, ball, { color: 0xc9ced8 });
    balls.push(ball.id);
    // Two strings in a V keep each ball swinging in one plane.
    for (const z of [-SPREAD, SPREAD]) {
      distanceConstraint.create(world, {
        bodyIdA: frame.id,
        bodyIdB: ball.id,
        pointA: [x, TOP, z],
        pointB: [x, 1.5, 0],
      });
      const line = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x, TOP, z), new THREE.Vector3()]),
        new THREE.LineBasicMaterial({ color: 0x9aa3b5 }),
      );
      line.userData = { ball: ball.id };
      strings.push(stage.add(line));
    }
  }

  // Lifting = teleporting the first `n` balls round their hanging point, at rest.
  const lift = (n: number): void => {
    const length = Math.hypot(TOP - 1.5, SPREAD);
    const drop = TOP - 1.5;
    for (let i = 0; i < 5; i++) {
      const body = rigidBody.get(world, balls[i]!)!;
      const x = (i - 2) * 2 * R;
      const angle = i < n ? -1.0 : 0;
      const pos: [number, number, number] = [x + Math.sin(angle) * drop, TOP - Math.cos(angle) * drop, 0];
      rigidBody.setPosition(world, body, pos, true);
      rigidBody.setLinearVelocity(world, body, [0, 0, 0]);
      rigidBody.setAngularVelocity(world, body, [0, 0, 0]);
    }
    stage.say(`${n} ball${n > 1 ? 's' : ''} lifted: ${n} fly out the far side (string length ${length.toFixed(2)} m)`);
  };

  let count = 1;
  stage.select('Lift', {
    options: [1, 2, 3].map((n) => ({ value: n, label: `${n} ball${n > 1 ? 's' : ''}` })),
    value: 1,
    onChange: (n) => (count = n),
  });
  stage.button('Release', () => lift(count));
  lift(1);
  if (stage.preview) stage.every(7000, (i) => lift((i % 2) + 1));

  stage.tick((dt) => {
    // Two half steps a frame keep the impacts crisp.
    updateWorld(world, undefined, dt / 2);
    updateWorld(world, undefined, dt / 2);
    for (const line of strings) {
      const body = rigidBody.get(world, line.userData.ball as number)!;
      const attr = line.geometry.getAttribute('position') as THREE.BufferAttribute;
      attr.setXYZ(1, body.position[0], body.position[1], body.position[2]);
      attr.needsUpdate = true;
    }
  });
  return stage.dispose;
};

export default mount;
