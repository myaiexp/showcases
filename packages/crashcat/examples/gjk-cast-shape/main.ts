// GJK cast shape: sweep one convex shape at another and find the time of impact
import {
  convexHull,
  createGjkCastShapeResult,
  createSupport,
  gjkCastShape,
  registerAll,
  setHullSupport,
  setSphereSupport,
  sphere,
  SupportFunctionMode,
} from 'crashcat';
import { mat4, quat, type Vec3, vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { dot, ghost, segment } from '../../shared/marks.ts';
import { createStage } from '../../shared/stage.ts';

registerAll();

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [-0.5, 3.5, 6.5], target: [-0.5, 0, 0], spin: 0 });

  const gem = convexHull.create({
    positions: [0, 1.4, 0, 1, 0.3, 0, -1, 0.3, 0, 0, 0.3, 1, 0, 0.3, -1, 0.7, 0.3, 0.7, -0.7, 0.3, 0.7, 0.7, 0.3, -0.7, -0.7, 0.3, -0.7, 0, -1.3, 0],
  });
  const ball = sphere.create({ radius: 0.5 });
  const gemMesh = ghost(stage, gem, 0x6c8cff, 1);
  const startMesh = ghost(stage, ball, 0xf4f1ea, 0.3);
  const stopMesh = ghost(stage, ball, 0xffe066, 0.85);
  const path = segment(stage, 0xf4f1ea, 0.03);
  const contact = dot(stage, 0xff6b6b, 0.12);

  const supportA = createSupport(); // the moving sphere, WITHOUT its position (it is in the transform)
  const supportB = createSupport(); // the hull, kept still in its own local space
  const result = createGjkCastShapeResult();
  const displacement: Vec3 = [6, 0, 0];

  stage.tick((dt, t) => {
    // Everything is expressed in the hull's local space; the hull's world rotation is applied to the view.
    const rotation = quat.setAxisAngle(quat.create(), [0.3, 0.9, 0.3], 0.8 * t);
    gemMesh.quaternion.set(...rotation);
    const inverse = quat.invert(quat.create(), rotation);

    const startWorld: Vec3 = [-3.5, 0.9 * Math.sin(t * 0.9), 0.9 * Math.cos(t * 0.7)];
    const startLocal = vec3.transformQuat(vec3.create(), startWorld, inverse);
    const transformAtoB = mat4.fromTranslation(mat4.create(), startLocal);
    const disp = vec3.transformQuat(vec3.create(), displacement, inverse);

    setSphereSupport(supportA, ball, SupportFunctionMode.EXCLUDE_CONVEX_RADIUS, [1, 1, 1]);
    setHullSupport(supportB, gem, SupportFunctionMode.EXCLUDE_CONVEX_RADIUS, [1, 1, 1]);
    gjkCastShape(result, transformAtoB, supportA, supportB, disp, 1e-4, supportA.convexRadius, supportB.convexRadius, 1);

    startMesh.position.set(...startWorld);
    const f = result.hit ? result.lambda : 1;
    const stopAt: Vec3 = [startWorld[0] + displacement[0] * f, startWorld[1], startWorld[2]];
    stopMesh.position.set(...stopAt);
    path.set(startWorld, [startWorld[0] + displacement[0], startWorld[1], startWorld[2]]);
    contact.visible = result.hit;
    if (result.hit) {
      // pointB is on the hull, in its local space; rotate it back to world space.
      contact.position.set(...vec3.transformQuat(vec3.create(), result.pointB, rotation));
    }
    stage.say(result.hit ? `lambda ${result.lambda.toFixed(2)}` : 'the sweep misses');
  });
  return stage.dispose;
};

export default mount;
