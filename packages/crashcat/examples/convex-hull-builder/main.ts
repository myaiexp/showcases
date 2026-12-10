// convexHullBuilder: points in, hull faces out
// (the QuickHull behind convexHull.create)
import { convexHullBuilder } from 'crashcat';
import { vec3, type Vec3 } from 'mathcat';
import * as THREE from 'three';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 1.5, 5.2], target: [0, 0, 0], spin: 0.25 });
  const count = 28;
  const seeds = Array.from({ length: count }, (_, i) => ({
    base: vec3.normalize(vec3.create(), [Math.sin(i * 12.9898) * 2, Math.sin(i * 78.233 + 1) * 2, Math.sin(i * 37.719 + 2) * 2]),
    radius: 0.4 + 1.6 * Math.abs(Math.sin(i * 4.1)),
    speed: 0.5 + (i % 5) * 0.15,
  }));

  const dots = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ size: 0.16, vertexColors: true }));
  const shell = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ color: 0x6c8cff, transparent: true, opacity: 0.35, side: THREE.DoubleSide, flatShading: true }));
  const edges = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xffe066 }));
  stage.add(dots);
  stage.add(shell);
  stage.add(edges);

  stage.tick((dt, t) => {
    // Points drift in and out along their own directions.
    const points: Vec3[] = seeds.map((s) => vec3.scale(vec3.create(), s.base, s.radius * (0.75 + 0.25 * Math.sin(t * s.speed + s.radius))));

    // The builder: create, then initialize with a vertex limit and a tolerance.
    const builder = convexHullBuilder.create(points);
    const { result } = convexHullBuilder.initialize(builder, 256, 1e-3);
    if (result !== convexHullBuilder.Result.Success) return;

    const onHull = new Set<number>();
    const triangles: number[] = [];
    const lines: number[] = [];
    for (const face of builder.faces) {
      if (face.removed || !face.firstEdge) continue;
      // The face is a loop of edges; each edge starts at one input point.
      const ring: number[] = [];
      let edge = face.firstEdge;
      do {
        ring.push(edge.mStartIdx);
        edge = edge.mNextEdge!;
      } while (edge !== face.firstEdge);
      for (let i = 0; i < ring.length; i++) {
        onHull.add(ring[i]!);
        lines.push(...points[ring[i]!]!, ...points[ring[(i + 1) % ring.length]!]!);
        if (i >= 1 && i < ring.length - 1) triangles.push(...points[ring[0]!]!, ...points[ring[i]!]!, ...points[ring[i + 1]!]!);
      }
    }
    const positions = new Float32Array(points.flatMap((p) => [...p]));
    const colours = new Float32Array(points.flatMap((_, i) => (onHull.has(i) ? [1, 0.88, 0.4] : [0.4, 0.44, 0.52])));
    dots.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    dots.geometry.setAttribute('color', new THREE.BufferAttribute(colours, 3));
    shell.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(triangles), 3));
    shell.geometry.computeVertexNormals();
    edges.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(lines), 3));
    const { volume } = convexHullBuilder.getCenterOfMassAndVolume(builder);
    stage.say(`${count} points, ${onHull.size} on the hull, ${builder.faces.filter((f) => !f.removed).length} faces, volume ${volume.toFixed(1)}`);
  });
  return stage.dispose;
};

export default mount;
