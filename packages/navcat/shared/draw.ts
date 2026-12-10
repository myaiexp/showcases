// three.js props for query results: path tubes, markers, agent bodies, rings
//
// These draw what a navcat query returned; they call nothing in navcat.
import * as THREE from 'three';
import type { Vec3 } from 'navcat';

export const ORANGE = 0xff7a1a;
export const PINK = 0xff3d8b;
export const CYAN = 0x2bd9ff;
export const LIME = 0x9be23c;
export const VIOLET = 0x9a6bff;
export const YELLOW = 0xffd23d;

/** Bright, distinct agent colours. */
export const PALETTE = [0xff7a1a, 0x2bd9ff, 0xff3d8b, 0x9be23c, 0x9a6bff, 0xffd23d, 0x29e3a3, 0xff5a4f];

const unlit = (color: THREE.ColorRepresentation, opacity = 1): THREE.MeshBasicMaterial =>
  new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthTest: true });

/**
 * A polyline of points drawn as tubes with a ball at each corner, lifted `lift` above the
 * surface. Empty or single-point input gives an empty group.
 */
export function pathLine(points: readonly Vec3[], color: THREE.ColorRepresentation = ORANGE, radius = 0.06, lift = 0.12): THREE.Group {
  const group = new THREE.Group();
  const mat = unlit(color);
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  for (let i = 0; i < points.length; i++) {
    const p = points[i]!;
    const ball = new THREE.Mesh(new THREE.SphereGeometry(radius * 1.6, 10, 8), mat.clone());
    ball.position.set(p[0], p[1] + lift, p[2]);
    group.add(ball);
    if (i === 0) continue;
    const q = points[i - 1]!;
    a.set(q[0], q[1] + lift, q[2]);
    b.set(p[0], p[1] + lift, p[2]);
    const len = a.distanceTo(b);
    if (len < 1e-4) continue;
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, 8, 1), mat.clone());
    tube.position.copy(a).add(b).multiplyScalar(0.5);
    tube.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    group.add(tube);
  }
  mat.dispose();
  return group;
}

/** A pin: a ball on a short stalk, standing at `p` (or at the origin until moved). */
export function marker(color: THREE.ColorRepresentation = PINK, size = 0.22, p?: Vec3): THREE.Group {
  const group = new THREE.Group();
  const ball = new THREE.Mesh(new THREE.SphereGeometry(size, 16, 12), unlit(color));
  ball.position.y = size * 3;
  const stalk = new THREE.Mesh(new THREE.CylinderGeometry(size * 0.18, size * 0.18, size * 3, 6), unlit(color));
  stalk.position.y = size * 1.5;
  const foot = new THREE.Mesh(new THREE.RingGeometry(size * 0.6, size * 0.9, 24), unlit(color, 0.7));
  foot.rotation.x = -Math.PI / 2;
  foot.position.y = 0.03;
  group.add(ball, stalk, foot);
  if (p) group.position.set(p[0], p[1], p[2]);
  return group;
}

/** A small ball at `p`, for sample points and path corners. */
export function dot(p: Vec3, color: THREE.ColorRepresentation = YELLOW, size = 0.1): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.SphereGeometry(size, 10, 8), unlit(color));
  m.position.set(p[0], p[1] + size, p[2]);
  return m;
}

/** An agent body: a lit capsule of `radius` and `height` whose feet are at its origin, with a nose. */
export function agentBody(radius: number, height: number, color: THREE.ColorRepresentation): THREE.Group {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.5, emissive: color, emissiveIntensity: 0.25 });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(radius, Math.max(0.01, height - radius * 2), 4, 12), mat);
  body.position.y = height / 2;
  const nose = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.35, 8, 6), unlit(0x111111));
  nose.position.set(0, height * 0.75, radius * 0.9);
  group.add(body, nose);
  return group;
}

/** A flat ring of `radius` on the ground, e.g. a search circle or a target zone. */
export function ring(radius: number, color: THREE.ColorRepresentation = CYAN, width = 0.06): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.RingGeometry(radius - width, radius, 64), unlit(color, 0.85));
  m.rotation.x = -Math.PI / 2;
  return m;
}

/** Points an agent body along its velocity on the ground plane (ignores tiny velocities). */
export function face(obj: THREE.Object3D, velocity: Vec3): void {
  if (velocity[0] * velocity[0] + velocity[2] * velocity[2] < 1e-4) return;
  obj.rotation.y = Math.atan2(velocity[0], velocity[2]);
}
