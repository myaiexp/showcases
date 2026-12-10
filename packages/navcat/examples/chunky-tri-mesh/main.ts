// chunkyTriMesh: chunks of triangles, and the ones a moving rectangle overlaps
import { chunkyTriMesh } from 'navcat/blocks';
import { getPositionsAndIndices } from 'navcat/three';
import * as THREE from 'three';
import type { Mount } from '@/types.ts';
import { courtyard } from '../../shared/levels.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 30.7, 16.5],
    spin: 0,
    hint: 'Click the courtyard to move the query rectangle; the slider resizes it.',
  });
  const level = courtyard();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);

  // Sort the triangles into a tree of chunks of at most 24 triangles each.
  const chunks = chunkyTriMesh.create(positions, indices, 24);
  const leaves = chunks.nodes.map((node, i) => ({ node, i })).filter(({ node }) => node.index >= 0);

  const rect = (min: number[], max: number[], y: number, color: number, parent: THREE.Group): void => {
    const pts = [min[0]!, y, min[1]!, max[0]!, y, min[1]!, max[0]!, y, max[1]!, min[0]!, y, max[1]!];
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    parent.add(new THREE.LineLoop(g, new THREE.LineBasicMaterial({ color })));
  };

  // every chunk's bounds on the ground, dim; the overlapped ones are redrawn bright
  const dim = stage.add(new THREE.Group());
  leaves.forEach(({ node }) => rect(node.bounds[0], node.bounds[1], 0.15, 0x6a7385, dim));
  let hot = stage.add(new THREE.Group());

  let centre: [number, number] = [-5, -4];
  let half = 3;
  const query = (): void => {
    const min: [number, number] = [centre[0] - half, centre[1] - half];
    const max: [number, number] = [centre[0] + half, centre[1] + half];
    const overlapping = chunkyTriMesh.getChunksOverlappingRect(chunks, min, max);
    const tris = chunkyTriMesh.getTrianglesInRect(chunks, min, max);

    stage.drop(hot);
    hot = stage.add(new THREE.Group());
    for (const i of overlapping) rect(chunks.nodes[i]!.bounds[0], chunks.nodes[i]!.bounds[1], 0.25, 0xffd23d, hot);
    rect(min, max, 0.35, 0xff3d8b, hot);
    // the triangles that came back, as orange outlines a little above the level
    const edges: number[] = [];
    for (let i = 0; i < tris.length; i += 3) {
      for (let e = 0; e < 3; e++) {
        for (const v of [tris[i + e]!, tris[i + ((e + 1) % 3)]!]) {
          edges.push(positions[v * 3]!, positions[v * 3 + 1]! + 0.05, positions[v * 3 + 2]!);
        }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(edges, 3));
    hot.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xff7a1a })));
    stage.say(`${overlapping.length} of ${leaves.length} chunks overlap; ${tris.length / 3} of ${indices.length / 3} triangles returned`);
  };

  query();
  stage.pick(level.meshes, (p) => {
    centre = [p[0], p[2]];
    query();
  });
  stage.slider('rectangle half-size', { min: 1, max: 8, step: 0.5, value: half, format: (v) => `${v} m`, onInput: (v) => ((half = v), query()) });
  // a card slides the rectangle round the yard
  if (stage.preview) {
    stage.every(150, (i) => {
      centre = [Math.cos(i * 0.08) * 6, Math.sin(i * 0.08) * 6];
      query();
    });
  }
  return stage.dispose;
};

export default mount;
