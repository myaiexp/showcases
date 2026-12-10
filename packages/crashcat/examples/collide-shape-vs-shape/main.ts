// Collide Shape vs Shape: contact points, depth and separating axis
// for two shapes, no world
import {
  box,
  collideShapeVsShape,
  createClosestCollideShapeCollector,
  createDefaultCollideShapeSettings,
  cylinder,
  EMPTY_SUB_SHAPE_ID,
  registerAll,
} from 'crashcat';
import { quat, vec3, type Vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { arrow, dot, ghost } from '../../shared/marks.ts';
import { createStage } from '../../shared/stage.ts';

registerAll();

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 3, 5.5], target: [0, 0, 0], spin: 0, hint: 'Raise the separation distance to get contacts before the shapes touch.' });

  const crate = box.create({ halfExtents: [0.6, 0.6, 0.6] });
  const drum = cylinder.create({ halfHeight: 0.9, radius: 0.9 });
  const crateMesh = ghost(stage, crate, 0xffb347, 0.9);
  const drumMesh = ghost(stage, drum, 0x6c8cff, 0.9);
  const pointA = dot(stage, 0xffffff, 0.15);
  const pointB = dot(stage, 0xff6b6b, 0.15);
  const axis = arrow(stage, 0xffe066);

  const collector = createClosestCollideShapeCollector();
  const settings = createDefaultCollideShapeSettings();
  settings.maxSeparationDistance = 0;
  const slider = stage.slider('separation distance', {
    min: 0, max: 1, step: 0.05, value: 0,
    onInput: (v) => { settings.maxSeparationDistance = v; },
  });
  stage.every(6000, () => {
    if (stage.preview) settings.maxSeparationDistance = settings.maxSeparationDistance > 0 ? 0 : 0.8;
    slider?.set(settings.maxSeparationDistance);
  });

  stage.tick((dt, t) => {
    const drumRotation = quat.setAxisAngle(quat.create(), [0, 0, 1], 0.5 * t);
    const cratePosition: Vec3 = [3 * Math.sin(t * 0.6), 0.3 * Math.sin(t * 1.3), 0.4];
    const crateRotation = quat.setAxisAngle(quat.create(), [0, 1, 0], 0.4 * t);
    crateMesh.position.set(...cratePosition);
    crateMesh.quaternion.set(...crateRotation);
    drumMesh.quaternion.set(...drumRotation);

    collector.reset();
    // Shape A is the crate, shape B the drum.
    collideShapeVsShape(
      collector, settings,
      crate, EMPTY_SUB_SHAPE_ID, 0, cratePosition[0], cratePosition[1], cratePosition[2],
      crateRotation[0], crateRotation[1], crateRotation[2], crateRotation[3], 1, 1, 1,
      drum, EMPTY_SUB_SHAPE_ID, 0, 0, 0, 0, drumRotation[0], drumRotation[1], drumRotation[2], drumRotation[3], 1, 1, 1,
    );
    const hit = collector.hit;
    const found = hit !== null;
    pointA.visible = found;
    pointB.visible = found;
    if (found) {
      pointA.position.set(...hit.pointA);
      pointB.position.set(...hit.pointB);
      // penetrationAxis points the way to move shape B out; its length is meaningless.
      axis.set(hit.pointB, vec3.normalize(vec3.create(), hit.penetrationAxis), 1);
      stage.say(`penetration ${hit.penetration.toFixed(2)} m`);
    } else {
      axis.set([0, 0, 0], [0, 1, 0], 0);
      stage.say('no contact');
    }
  });
  return stage.dispose;
};

export default mount;
