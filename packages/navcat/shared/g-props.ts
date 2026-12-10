// Navmesh read-outs: bright poly, detail and tile edges, counts
//
// These only read the tile arrays a navmesh already holds; they call nothing in navcat.
import * as THREE from 'three';
import type { Heightfield, NavMesh, NavMeshTile, Vec3 } from 'navcat';

const tilesOf = (navMesh: NavMesh): NavMeshTile[] => Object.values(navMesh.tiles) as NavMeshTile[];

/** The number of polygons across every tile. */
export function polyCount(navMesh: NavMesh): number {
  return tilesOf(navMesh).reduce((n, t) => n + t.polys.length, 0);
}

/** The number of detail triangles across every tile. */
export function detailTriangleCount(navMesh: NavMesh): number {
  return tilesOf(navMesh).reduce((n, t) => n + t.detailTriangles.length / 4, 0);
}

function lines(positions: number[], color: THREE.ColorRepresentation, opacity: number): THREE.LineSegments {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  const material = new THREE.LineBasicMaterial({ color, transparent: opacity < 1, opacity });
  return new THREE.LineSegments(geometry, material);
}

/** Every polygon edge of the navmesh as a bright line, lifted a little off the surface. */
export function polyEdges(navMesh: NavMesh, color: THREE.ColorRepresentation = 0x2bd9ff, lift = 0.06): THREE.LineSegments {
  const out: number[] = [];
  for (const tile of tilesOf(navMesh)) {
    for (const poly of tile.polys) {
      const n = poly.vertices.length;
      for (let j = 0; j < n; j++) {
        for (const k of [poly.vertices[j]!, poly.vertices[(j + 1) % n]!]) {
          out.push(tile.vertices[k * 3]!, tile.vertices[k * 3 + 1]! + lift, tile.vertices[k * 3 + 2]!);
        }
      }
    }
  }
  return lines(out, color, 1);
}

/** Every detail-triangle edge of the navmesh as a thin line, lifted a little off the surface. */
export function detailEdges(navMesh: NavMesh, color: THREE.ColorRepresentation = 0xffd23d, lift = 0.07): THREE.LineSegments {
  const out: number[] = [];
  for (const tile of tilesOf(navMesh)) {
    tile.polys.forEach((poly, i) => {
      const sub = tile.detailMeshes[i];
      if (!sub) return;
      const at = (v: number): number[] => {
        if (v < poly.vertices.length) {
          const k = poly.vertices[v]! * 3;
          return [tile.vertices[k]!, tile.vertices[k + 1]!, tile.vertices[k + 2]!];
        }
        const k = (sub.verticesBase + v - poly.vertices.length) * 3;
        return [tile.detailVertices[k]!, tile.detailVertices[k + 1]!, tile.detailVertices[k + 2]!];
      };
      for (let t = 0; t < sub.trianglesCount; t++) {
        const b = (sub.trianglesBase + t) * 4;
        const a = tile.detailTriangles;
        for (const [p, q] of [[0, 1], [1, 2], [2, 0]] as const) {
          const u = at(a[b + p]!);
          const w = at(a[b + q]!);
          out.push(u[0]!, u[1]! + lift, u[2]!, w[0]!, w[1]! + lift, w[2]!);
        }
      }
    });
  }
  return lines(out, color, 0.9);
}

/** Each tile's footprint as a rectangle on the ground, so tile seams read in a tiled navmesh. */
export function tileOutlines(navMesh: NavMesh, color: THREE.ColorRepresentation = 0xffd23d, y = 0.05): THREE.LineSegments {
  const out: number[] = [];
  for (const tile of tilesOf(navMesh)) {
    const [x0, , z0, x1, , z1] = tile.bounds;
    const at = tile.bounds[1] + y;
    const corners = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]] as const;
    for (let i = 0; i < 4; i++) {
      const [ax, az] = corners[i]!;
      const [bx, bz] = corners[(i + 1) % 4]!;
      out.push(ax, at, az, bx, at, bz);
    }
  }
  return lines(out, color, 0.9);
}

/** The spans in a heightfield's columns: all of them, or only those still marked walkable. */
export function countSpans(heightfield: Heightfield, walkableOnly = false): number {
  let n = 0;
  for (const first of heightfield.spans) {
    for (let span = first; span; span = span.next) if (!walkableOnly || span.area !== 0) n++;
  }
  return n;
}

/** The edges of every input triangle as thin lines. */
export function wireframe(positions: ArrayLike<number>, indices: ArrayLike<number>, color: THREE.ColorRepresentation = 0x2bd9ff): THREE.LineSegments {
  const out: number[] = [];
  for (let i = 0; i < indices.length; i += 3) {
    for (let e = 0; e < 3; e++) {
      for (const v of [indices[i + e]!, indices[i + ((e + 1) % 3)]!]) out.push(positions[v * 3]!, positions[v * 3 + 1]! + 0.02, positions[v * 3 + 2]!);
    }
  }
  return lines(out, color, 0.8);
}

/** The length of a polyline. */
export function pathLength(points: readonly Vec3[]): number {
  let length = 0;
  for (let i = 1; i < points.length; i++) {
    length += Math.hypot(points[i]![0] - points[i - 1]![0], points[i]![1] - points[i - 1]![1], points[i]![2] - points[i - 1]![2]);
  }
  return length;
}

/** The point `distance` along a polyline, clamped to its ends. */
export function pointAlong(points: readonly Vec3[], distance: number): Vec3 {
  let left = Math.max(0, distance);
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]!;
    const b = points[i]!;
    const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    if (left <= len && len > 0) {
      const t = left / len;
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    }
    left -= len;
  }
  return points.length ? [...points[points.length - 1]!] as Vec3 : [0, 0, 0];
}

/** A ladder from `from` up to `to`: two rails and a rung every 0.4 m. */
export function ladderMesh(from: Vec3, to: Vec3, color: THREE.ColorRepresentation = 0xb07a3c): THREE.Group {
  const group = new THREE.Group();
  const material = new THREE.MeshStandardMaterial({ color, roughness: 0.8 });
  const a = new THREE.Vector3(...from);
  const b = new THREE.Vector3(...to);
  const axis = b.clone().sub(a);
  const length = axis.length();
  const side = new THREE.Vector3(-axis.z, 0, axis.x).normalize().multiplyScalar(0.3);
  const orient = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis.clone().normalize());
  for (const sign of [-1, 1]) {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, length, 6), material);
    rail.position.copy(a).addScaledVector(axis, 0.5).addScaledVector(side, sign);
    rail.quaternion.copy(orient);
    group.add(rail);
  }
  for (let d = 0.3; d < length; d += 0.4) {
    const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.6, 5), material);
    rung.position.copy(a).addScaledVector(axis, d / length);
    rung.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), side.clone().normalize());
    group.add(rung);
  }
  return group;
}
