// getShapeSupportingFace: the polygon of a shape facing a direction, as used to build contact manifolds
import { box, convexHull, createFace, getShapeSupportingFace, registerAll } from 'crashcat';
import { mat4, quat, type Vec3, vec3 } from 'mathcat';
import * as THREE from 'three';
import type { Mount } from '@/types.ts';
import { arrow, ghost } from '../../shared/marks.ts';
import { createStage } from '../../shared/stage.ts';

registerAll();

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 3, 9], target: [0, 0, 0], spin: 0 });

  const crate = box.create({ halfExtents: [0.9, 0.7, 0.7] });
  const prism = convexHull.create({ positions: [-0.8, -0.7, -0.6, 0.8, -0.7, -0.6, 0, -0.7, 0.8, -0.8, 0.7, -0.6, 0.8, 0.7, -0.6, 0, 0.7, 0.8] });
  const items = [
    { x: -2.3, shape: crate, color: 0x6c8cff },
    { x: 2.3, shape: prism, color: 0xffb347 },
  ].map((item) => {
    const outline = stage.add(new THREE.LineLoop(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xffe066 })));
    return { ...item, mesh: ghost(stage, item.shape, item.color, 0.5), outline, face: createFace() };
  });
  const pointer = arrow(stage, 0xffffff);
  const transform = mat4.create();

  stage.tick((dt, t) => {
    // The query direction is fixed, pointing up and out; the shapes spin underneath it.
    const worldDirection: Vec3 = vec3.normalize(vec3.create(), [0.3, 1, 0.5]);
    pointer.set([0, 2, 0], worldDirection, 1.2);
    for (const [i, item] of items.entries()) {
      const rotation = quat.setAxisAngle(quat.create(), [0.4, 1, 0.2], 0.5 * t + i * 2);
      mat4.fromRotationTranslation(transform, rotation, [item.x, 0, 0]);
      item.mesh.position.set(item.x, 0, 0);
      item.mesh.quaternion.set(...rotation);
      // The direction is given in the shape's local space; the face comes back in world space.
      const local = vec3.transformQuat(vec3.create(), worldDirection, quat.invert(quat.create(), rotation));
      getShapeSupportingFace(item.face, item.shape, 0, local, transform, [1, 1, 1]);
      item.outline.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(item.face.vertices.slice(0, item.face.numVertices * 3)), 3));
      item.outline.geometry.computeBoundingSphere();
    }
    stage.say(`faces with ${items.map((i) => i.face.numVertices).join(' and ')} vertices`);
  });
  return stage.dispose;
};

export default mount;
