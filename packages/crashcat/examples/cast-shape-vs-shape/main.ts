// Cast Shape vs Shape: sweep one shape at another shape, no world needed
import {
  castShapeVsShape,
  CastShapeStatus,
  convexHull,
  createClosestCastShapeCollector,
  createDefaultCastShapeSettings,
  EMPTY_SUB_SHAPE_ID,
  registerAll,
  sphere,
} from 'crashcat';
import { quat, vec3, type Vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { arrow, dot, ghost, segment } from '../../shared/marks.ts';
import { createStage } from '../../shared/stage.ts';

registerAll();

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [-0.5, 3.5, 6.5], target: [-0.5, 0, 0], spin: 0 });

  const gem = convexHull.create({
    positions: [0, 1.4, 0, 1, 0.3, 0, -1, 0.3, 0, 0, 0.3, 1, 0, 0.3, -1, 0.7, 0.3, 0.7, -0.7, 0.3, 0.7, 0.7, 0.3, -0.7, -0.7, 0.3, -0.7, 0, -1.3, 0],
  });
  const gemMesh = ghost(stage, gem, 0x6c8cff, 1);
  const ball = sphere.create({ radius: 0.5 });
  const startMesh = ghost(stage, ball, 0xf4f1ea, 0.3);
  const stopMesh = ghost(stage, ball, 0xffe066, 0.85);
  const path = segment(stage, 0xf4f1ea, 0.03);
  const contact = dot(stage, 0xff6b6b, 0.12);
  const normalArrow = arrow(stage, 0xff6b6b);

  const collector = createClosestCastShapeCollector();
  const castSettings = createDefaultCastShapeSettings();
  const displacement: Vec3 = [6, 0, 0];

  stage.tick((dt, t) => {
    const rotation = quat.setAxisAngle(quat.create(), [0.3, 0.9, 0.3], 0.8 * t);
    gemMesh.quaternion.set(...rotation);
    const start: Vec3 = [-3.5, 0.9 * Math.sin(t * 0.9), 0.9 * Math.cos(t * 0.7)];
    startMesh.position.set(...start);

    collector.reset();
    castShapeVsShape(
      collector, castSettings,
      ball, EMPTY_SUB_SHAPE_ID, 0, start[0], start[1], start[2], 0, 0, 0, 1, 1, 1, 1,
      displacement[0], displacement[1], displacement[2],
      gem, EMPTY_SUB_SHAPE_ID, 0, 0, 0, 0, rotation[0], rotation[1], rotation[2], rotation[3], 1, 1, 1,
    );
    const hit = collector.hit;
    const colliding = hit.status === CastShapeStatus.COLLIDING;
    const f = colliding ? hit.fraction : 1;
    const stopAt = vec3.scaleAndAdd(vec3.create(), start, displacement, f);
    stopMesh.position.set(...stopAt);
    path.set(start, vec3.add(vec3.create(), start, displacement));
    contact.visible = colliding;
    if (colliding) {
      contact.position.set(...hit.pointB);
      normalArrow.set(hit.pointB, hit.normal, 1.1);
    } else normalArrow.set(stopAt, [0, 1, 0], 0);
    stage.say(colliding ? `touches at fraction ${f.toFixed(2)}` : 'misses the hull');
  });
  return stage.dispose;
};

export default mount;
