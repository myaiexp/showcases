// Support functions: the point of a convex shape furthest along a direction
// per shape type
import {
  box,
  capsule,
  convexHull,
  createSupport,
  cylinder,
  getSupport,
  registerAll,
  setBoxSupport,
  setCapsuleSupport,
  setCylinderSupport,
  setHullSupport,
  setSphereSupport,
  sphere,
  type Support,
  SupportFunctionMode,
} from 'crashcat';
import { mat4, quat, vec3, type Vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { arrow, dot, ghost } from '../../shared/marks.ts';
import { createStage } from '../../shared/stage.ts';

registerAll();

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 3.5, 14.5], target: [0, 0, 0], spin: 0 });
  const ONE: Vec3 = [1, 1, 1];
  const mode = SupportFunctionMode.INCLUDE_CONVEX_RADIUS;

  const boxShape = box.create({ halfExtents: [0.7, 0.5, 0.6] });
  const sphereShape = sphere.create({ radius: 0.8 });
  const capsuleShape = capsule.create({ halfHeightOfCylinder: 0.5, radius: 0.5 });
  const cylinderShape = cylinder.create({ halfHeight: 0.6, radius: 0.7 });
  const hullShape = convexHull.create({ positions: [0, 1, 0, 0.9, 0, 0, -0.9, 0, 0, 0, 0, 0.9, 0, 0, -0.9, 0, -0.8, 0, 0.5, 0.5, 0.5] });

  // Each entry fills its Support with the setter for its shape type.
  const entries = [
    { x: -6, shape: boxShape, color: 0xff6b6b, fill: (s: Support) => setBoxSupport(s, boxShape, mode, ONE) },
    { x: -3, shape: sphereShape, color: 0xffb347, fill: (s: Support) => setSphereSupport(s, sphereShape, mode, ONE) },
    { x: 0, shape: capsuleShape, color: 0x7bd88f, fill: (s: Support) => setCapsuleSupport(s, capsuleShape, mode, ONE) },
    { x: 3, shape: cylinderShape, color: 0x6c8cff, fill: (s: Support) => setCylinderSupport(s, cylinderShape, mode, ONE) },
    { x: 6, shape: hullShape, color: 0xb48cff, fill: (s: Support) => setHullSupport(s, hullShape, mode, ONE) },
  ].map((e) => ({ ...e, support: createSupport(), mesh: ghost(stage, e.shape, e.color, 0.55), point: dot(stage, 0xffffff, 0.14), arrow: arrow(stage, 0xffe066) }));

  const out = vec3.create();
  stage.tick((dt, t) => {
    // One direction sweeping around, shared by all shapes.
    const direction: Vec3 = vec3.normalize(vec3.create(), [Math.cos(t * 0.9), 0.7 * Math.sin(t * 1.3), Math.sin(t * 0.9)]);
    entries.forEach((e, i) => {
      const rotation = quat.setAxisAngle(quat.create(), [0.2, 1, 0.1], 0.3 * t + i);
      e.mesh.position.set(e.x, 0, 0);
      e.mesh.quaternion.set(...rotation);
      e.fill(e.support);
      e.support.hasTransform = true; // set after the fill: it resets the transform
      mat4.fromRotationTranslation(e.support.transform, rotation, [e.x, 0, 0]);
      getSupport(out, e.support, direction);
      e.point.position.set(...out);
      e.arrow.set([e.x, 0, 0], direction, 1.3);
    });
  });
  stage.say('white dot: getSupport(out, support, direction) for the yellow direction');
  return stage.dispose;
};

export default mount;
