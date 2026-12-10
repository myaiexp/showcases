// Small three.js markers for query examples: dots, segments, arrows
// and translucent shape ghosts
import * as THREE from 'three';
import type { Shape } from 'crashcat';
import { createShapeHelper } from 'crashcat/three';
import type { Vec3 } from 'mathcat';
import type { Stage } from './stage.ts';

const Y = new THREE.Vector3(0, 1, 0);

/** A small sphere marker, added to the stage. Move it with `.position.set(...)`. */
export function dot(stage: Stage, color: THREE.ColorRepresentation, radius = 0.12): THREE.Mesh {
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 14, 10),
    new THREE.MeshBasicMaterial({ color }),
  );
  return stage.add(mesh);
}

export interface Segment {
  mesh: THREE.Mesh;
  /** Stretches the segment between two world points. */
  set(a: Vec3, b: Vec3): void;
  color(c: THREE.ColorRepresentation): void;
}

/** A thin cylinder that stands in for a line segment, added to the stage. */
export function segment(stage: Stage, color: THREE.ColorRepresentation, radius = 0.045): Segment {
  const material = new THREE.MeshBasicMaterial({ color });
  const mesh = stage.add(new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 1, 6), material));
  const d = new THREE.Vector3();
  return {
    mesh,
    set(a, b) {
      d.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      const len = d.length();
      mesh.visible = len > 1e-6;
      if (!mesh.visible) return;
      mesh.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
      mesh.scale.set(1, len, 1);
      mesh.quaternion.setFromUnitVectors(Y, d.divideScalar(len));
    },
    color: (c) => material.color.set(c),
  };
}

/** An arrow from `from` along `dir` (unit) with the given length. */
export function arrow(stage: Stage, color: THREE.ColorRepresentation): { set(from: Vec3, dir: Vec3, length: number): void; object: THREE.ArrowHelper } {
  const object = stage.add(new THREE.ArrowHelper(Y, new THREE.Vector3(), 1, color, 0.3, 0.18));
  const d = new THREE.Vector3();
  return {
    object,
    set(from, dir, length) {
      object.visible = length > 1e-4;
      object.position.set(from[0], from[1], from[2]);
      if (length > 1e-4) {
        object.setDirection(d.set(dir[0], dir[1], dir[2]).normalize());
        object.setLength(length, Math.min(0.3, length * 0.4), 0.18);
      }
    },
  };
}

export type Ghost = THREE.Object3D & { material: THREE.MeshStandardMaterial };

/** A translucent mesh of `shape` that is not a body: set `.position` and `.quaternion` yourself, recolour with `.material`. */
export function ghost(stage: Stage, shape: Shape, color: THREE.ColorRepresentation, opacity = 0.4): Ghost {
  const material = new THREE.MeshStandardMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity >= 1 });
  const helper = stage.own(createShapeHelper(shape, { material }));
  return Object.assign(stage.add(helper.object), { material });
}

/** A wireframe box for showing an AABB ([minX, minY, minZ, maxX, maxY, maxZ]), added to the stage. */
export function wireBox(stage: Stage, color: THREE.ColorRepresentation): { object: THREE.LineSegments; set(aabb: ArrayLike<number>): void } {
  const material = new THREE.LineBasicMaterial({ color });
  const object = stage.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), material));
  return {
    object,
    set(b) {
      object.position.set((b[0]! + b[3]!) / 2, (b[1]! + b[4]!) / 2, (b[2]! + b[5]!) / 2);
      object.scale.set(Math.max(b[3]! - b[0]!, 1e-3), Math.max(b[4]! - b[1]!, 1e-3), Math.max(b[5]! - b[2]!, 1e-3));
    },
  };
}
