// A ring of pillars and lintels is one static body; balls bounce around inside it
import { box, cylinder, MotionType, rigidBody, sphere, staticCompound, updateWorld } from 'crashcat';
import { quat as q } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [7, 7, 10], target: [0, 1.5, 0] });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [7, 0.5, 7] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
  });
  stage.view(world, floor, { color: 0xc7cbd4 });

  // 14 pillars on a ring with a lintel across each gap: 28 children in one static shape.
  const children: staticCompound.StaticCompoundShapeSettings['children'] = [];
  const pillar = cylinder.create({ halfHeight: 1.4, radius: 0.35 });
  const count = 14;
  const radius = 4;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    children.push({ position: [Math.cos(a) * radius, 1.4, Math.sin(a) * radius], quaternion: q.create(), shape: pillar });
    const mid = a + Math.PI / count;
    const span = 2 * radius * Math.sin(Math.PI / count);
    children.push({
      position: [Math.cos(mid) * radius * 0.99, 3.05, Math.sin(mid) * radius * 0.99],
      quaternion: q.setAxisAngle(q.create(), [0, 1, 0], -mid - Math.PI / 2),
      shape: box.create({ halfExtents: [span / 2 + 0.1, 0.25, 0.4] }),
    });
  }
  // Like a compound, but with a BVH built for fast queries, and it cannot be dynamic.
  const ruin = staticCompound.create({ children, bvhMaxLeafChildren: 4 });
  const ruinBody = rigidBody.create(world, { shape: ruin, motionType: MotionType.STATIC, objectLayer: STATIC });
  stage.view(world, ruinBody, { color: 0xd9d4c7 });

  const ball = sphere.create({ radius: 0.4 });
  const ids: number[] = [];
  stage.every(stage.preview ? 450 : 350, () => {
    const a = Math.random() * Math.PI * 2;
    const r = Math.random() * 3.2;
    const b = rigidBody.create(world, {
      shape: ball,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [Math.cos(a) * r, 7, Math.sin(a) * r],
      restitution: 0.5,
    });
    stage.view(world, b);
    ids.push(b.id);
    if (ids.length > 26) {
      const old = rigidBody.get(world, ids.shift()!);
      if (old) rigidBody.remove(world, old);
    }
  });

  stage.tick((dt) => updateWorld(world, undefined, dt));
  stage.say(`staticCompound.create: ${children.length} children, one static body`);
  return stage.dispose;
};

export default mount;
