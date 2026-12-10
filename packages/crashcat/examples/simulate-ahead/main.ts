// Simulating ten seconds at once: step the world 600 times in a loop
// then replay the recording
import * as THREE from 'three';
import { box, MotionType, rigidBody, sphere, updateWorld } from 'crashcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [8, 6, 11], target: [0, 2, 0], hint: 'Simulate runs 600 steps in one go and draws every path; drag to orbit.' });

  const record = (): { frames: Float32Array[]; ms: number; ids: number[]; world: ReturnType<typeof quickWorld>['world'] } => {
    stage.clearViews();
    const { world, MOVING, STATIC } = quickWorld();
    const ground = rigidBody.create(world, {
      shape: box.create({ halfExtents: [6, 0.5, 6] }),
      motionType: MotionType.STATIC,
      objectLayer: STATIC,
      position: [0, -0.5, 0],
    });
    stage.view(world, ground, { color: 0xd9d4c7 });
    const ids: number[] = [];
    for (let i = 0; i < 8; i++) {
      const body = rigidBody.create(world, {
        shape: i % 2 ? sphere.create({ radius: 0.35 }) : box.create({ halfExtents: [0.3, 0.3, 0.3] }),
        motionType: MotionType.DYNAMIC,
        objectLayer: MOVING,
        position: [(Math.random() - 0.5) * 2, 4 + i * 0.8, (Math.random() - 0.5) * 2],
        restitution: 0.5,
      });
      rigidBody.setLinearVelocity(world, body, [(Math.random() - 0.5) * 6, 2, (Math.random() - 0.5) * 6]);
      stage.view(world, body);
      ids.push(body.id);
    }
    // Ten simulated seconds, as fast as the CPU goes: no rendering in between.
    const frames: Float32Array[] = [];
    const t0 = performance.now();
    for (let i = 0; i < 60 * 10; i++) {
      updateWorld(world, undefined, 1 / 60);
      const f = new Float32Array(ids.length * 7);
      ids.forEach((id, k) => {
        const b = rigidBody.get(world, id)!;
        f.set(b.position, k * 7);
        f.set(b.quaternion, k * 7 + 3);
      });
      frames.push(f);
    }
    return { frames, ms: performance.now() - t0, ids, world };
  };

  let rec = record();
  let paths: THREE.Line[] = [];
  const drawPaths = (): void => {
    for (const p of paths) stage.drop(p);
    paths = rec.ids.map((_id, k) => {
      const pts = rec.frames.map((f) => new THREE.Vector3(f[k * 7]!, f[k * 7 + 1]!, f[k * 7 + 2]!));
      const color = new THREE.Color().setHSL(k / rec.ids.length, 0.7, 0.6);
      return stage.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color })));
    });
    stage.say(`600 steps (10 s of simulation) took ${rec.ms.toFixed(0)} ms; replaying the recording`);
  };
  drawPaths();
  const again = (): void => {
    rec = record();
    drawPaths();
    t = 0;
  };
  stage.button('Simulate again', again);

  // Replay: put each body where the recording says, at real-time speed. updateWorld is not called.
  let t = 0;
  stage.tick((dt) => {
    t += dt;
    if (t > 11) {
      if (stage.preview) again();
      else t = 0;
    }
    const f = rec.frames[Math.min(rec.frames.length - 1, Math.floor(t * 60))]!;
    rec.ids.forEach((id, k) => {
      const b = rigidBody.get(rec.world, id)!;
      rigidBody.setTransform(
        rec.world,
        b,
        [f[k * 7]!, f[k * 7 + 1]!, f[k * 7 + 2]!],
        [f[k * 7 + 3]!, f[k * 7 + 4]!, f[k * 7 + 5]!, f[k * 7 + 6]!],
        false,
      );
    });
  });
  return stage.dispose;
};

export default mount;
