// getClosestPointOnDetailEdges, boundary only or every edge
import { getClosestPointOnDetailEdges, getTileAndPolyByRef, type Vec3 } from 'navcat';
import { generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, createNavMeshPolyHelper, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { dot, marker, PINK, pathLine, YELLOW } from '../../shared/draw.ts';
import { plaza } from '../../shared/levels.ts';
import { navOptions } from '../../shared/options.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 31, 21],
    hint: 'The probe loops inside the largest polygon. The white lines on it are detail-mesh edges: switch boundary only on and off.',
  });
  const level = plaza();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions({ detailSampleDistanceVoxels: 4 }));
  stage.show(createNavMeshHelper(navMesh));

  // the largest polygon, by area in xz, has the most detail inside it
  const tile = Object.values(navMesh.tiles)[0]!;
  let polyIndex = 0;
  let best = 0;
  tile.polys.forEach((poly, i) => {
    let area = 0;
    for (let a = 0, b = poly.vertices.length - 1; a < poly.vertices.length; b = a++) {
      const va = poly.vertices[a]! * 3;
      const vb = poly.vertices[b]! * 3;
      area += tile.vertices[vb]! * tile.vertices[va + 2]! - tile.vertices[va]! * tile.vertices[vb + 2]!;
    }
    if (Math.abs(area) > best) [best, polyIndex] = [Math.abs(area), i];
  });
  const poly = tile.polys[polyIndex]!;
  const node = navMesh.nodes[tile.polyNodes[polyIndex]!]!;
  stage.show(createNavMeshPolyHelper(navMesh, node.ref, [0.2, 0.5, 1]));
  const tp = getTileAndPolyByRef(node.ref, navMesh);
  if (!tp.success) return stage.dispose;

  const verts = poly.vertices.map((v) => [tile.vertices[v * 3]!, tile.vertices[v * 3 + 1]!, tile.vertices[v * 3 + 2]!] as Vec3);
  const centre: Vec3 = [0, 0, 0];
  for (const v of verts) for (let k = 0; k < 3; k++) centre[k]! += v[k]! / verts.length;

  let onlyBoundary = false;
  const probe = stage.add(marker(PINK, 0.12));
  let link = stage.add(pathLine([]));
  const found: Vec3 = [0, 0, 0];
  stage.tick((_dt, t) => {
    // a point on a loop round the polygon at 70% of the way out: always inside, convex
    const u = ((t * 0.25) % 1) * verts.length;
    const a = verts[Math.floor(u) % verts.length]!;
    const b = verts[(Math.floor(u) + 1) % verts.length]!;
    const f = u - Math.floor(u);
    const edge: Vec3 = [a[0] + (b[0] - a[0]) * f, a[1], a[2] + (b[2] - a[2]) * f];
    const pos: Vec3 = [centre[0] + (edge[0] - centre[0]) * 0.7, centre[1], centre[2] + (edge[2] - centre[2]) * 0.7];
    probe.position.set(...pos);
    const sq = getClosestPointOnDetailEdges(found, tp.tile, tp.poly, tp.polyIndex, pos, onlyBoundary);
    stage.drop(link);
    link = stage.add(pathLine([pos, found], YELLOW, 0.03, 0.1));
    link.add(dot(found, YELLOW, 0.14));
    stage.say(`onlyBoundary ${onlyBoundary}: nearest detail edge ${Math.sqrt(sq).toFixed(2)} away`);
  });
  if (stage.preview) stage.every(3500, () => (onlyBoundary = !onlyBoundary));
  else stage.toggle('onlyBoundary', { checked: false, onChange: (v) => (onlyBoundary = v) });
  return stage.dispose;
};

export default mount;
