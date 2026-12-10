// Query-gallery props: line sets, arrows, box frames, discs, smooth wandering
//
// These draw what a query returned or move a probe about; they call nothing in navcat.
import * as THREE from 'three';
import type { Vec3 } from 'navcat';
import { CYAN } from './draw.ts';

/** Thin lines joining consecutive pairs: [a0, b0, a1, b1, ...], lifted `lift` above the surface. */
export function lineSet(points: readonly Vec3[], color: THREE.ColorRepresentation = CYAN, lift = 0.12): THREE.LineSegments {
  const pos = new Float32Array(points.length * 3);
  points.forEach((p, i) => pos.set([p[0], p[1] + lift, p[2]], i * 3));
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  return new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({ color }));
}

/** A thick arrow lying on the ground from `from` to `to`: a tube with a cone head. */
export function arrow(from: Vec3, to: Vec3, color: THREE.ColorRepresentation = CYAN, thickness = 0.05, lift = 0.15): THREE.Group {
  const group = new THREE.Group();
  const a = new THREE.Vector3(from[0], from[1] + lift, from[2]);
  const b = new THREE.Vector3(to[0], to[1] + lift, to[2]);
  const len = a.distanceTo(b);
  if (len < 1e-4) return group;
  const mat = new THREE.MeshBasicMaterial({ color });
  const head = Math.min(len * 0.45, thickness * 5);
  const dir = b.clone().sub(a).normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(thickness, thickness, len - head, 6), mat);
  shaft.position.copy(a).addScaledVector(dir, (len - head) / 2);
  shaft.quaternion.copy(q);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(thickness * 2.6, head, 8), mat);
  tip.position.copy(b).addScaledVector(dir, -head / 2);
  tip.quaternion.copy(q);
  group.add(shaft, tip);
  return group;
}

/** A wireframe box of half-size `half` about `centre`. */
export function boxFrame(centre: Vec3, half: Vec3, color: THREE.ColorRepresentation = CYAN): THREE.LineSegments {
  const edges = new THREE.EdgesGeometry(new THREE.BoxGeometry(half[0] * 2, half[1] * 2, half[2] * 2));
  const frame = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color }));
  frame.position.set(centre[0], centre[1], centre[2]);
  return frame;
}

/** A translucent, depth-test-free flat disc on the ground, for areas and zones. */
export function disc(radius: number, color: THREE.ColorRepresentation = CYAN, opacity = 0.18): THREE.Mesh {
  const m = new THREE.Mesh(
    new THREE.CircleGeometry(radius, 48),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false }),
  );
  m.rotation.x = -Math.PI / 2;
  return m;
}

/**
 * A smooth, repeating wander across a rectangle: two sines per axis, so a probe sweeps it
 * without a random walk. Returns [x, z]; `phase` offsets one probe from another.
 */
export function wander(t: number, halfX: number, halfZ: number, phase = 0, speed = 0.3): [number, number] {
  const s = t * speed + phase;
  return [halfX * (0.6 * Math.sin(s * 1.0) + 0.4 * Math.sin(s * 2.3 + 1)), halfZ * (0.6 * Math.sin(s * 1.3 + 2) + 0.4 * Math.cos(s * 1.9))];
}

/** Colour ramp from t = 0 (cyan) to t = 1 (red), as an `[r, g, b]` triple in 0..1. */
export function heat(t: number): [number, number, number] {
  const c = new THREE.Color().setHSL((1 - Math.min(1, Math.max(0, t))) * 0.55, 0.9, 0.5);
  return [c.r, c.g, c.b];
}
