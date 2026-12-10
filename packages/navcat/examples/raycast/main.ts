// A fan of navmesh raycasts with hit points and normals
import {
  createFindNearestPolyResult,
  DEFAULT_QUERY_FILTER,
  findNearestPoly,
  raycast,
  type Vec3,
} from 'navcat';
import { generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { dot, LIME, marker, PINK, YELLOW } from '../../shared/draw.ts';
import { courtyard } from '../../shared/levels.ts';
import { navOptions } from '../../shared/options.ts';
import { arrow, lineSet, wander } from '../../shared/q-props.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 25, 18],
    hint: 'Move the pointer to move the origin. Each ray is up to 9 long: green reaches its end, yellow dots are hits, pink arrows are hitNormal.',
  });
  const level = courtyard();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions());
  stage.show(createNavMeshHelper(navMesh));

  const pin = stage.add(marker(LIME));
  let drawn = stage.add(lineSet([]));
  const origin: Vec3 = [0, 0, 7];
  const nearest = createFindNearestPolyResult();
  const RAYS = stage.preview ? 40 : 72;
  const LENGTH = 9;

  const cast = (): void => {
    findNearestPoly(nearest, navMesh, origin, [1, 2, 1], DEFAULT_QUERY_FILTER);
    if (!nearest.success) return;
    const from = nearest.position;
    pin.position.set(...from);
    stage.drop(drawn);
    const free: Vec3[] = [];
    const blocked: Vec3[] = [];
    drawn = stage.add(lineSet([]));
    let hits = 0;
    for (let i = 0; i < RAYS; i++) {
      const a = (i / RAYS) * Math.PI * 2;
      const end: Vec3 = [from[0] + Math.cos(a) * LENGTH, from[1], from[2] + Math.sin(a) * LENGTH];
      // The ray runs along the mesh from `from`; t is where it left it, and hitNormal the edge it hit.
      const result = raycast(navMesh, nearest.nodeRef, from, end, DEFAULT_QUERY_FILTER);
      if (result.t >= 1) {
        free.push(from, end);
        continue;
      }
      const hit: Vec3 = [from[0] + (end[0] - from[0]) * result.t, from[1], from[2] + (end[2] - from[2]) * result.t];
      blocked.push(from, hit);
      hits++;
      drawn.add(dot(hit, YELLOW, 0.1));
      if (i % 3 === 0) {
        const n = result.hitNormal;
        drawn.add(arrow(hit, [hit[0] + n[0] * 0.9, hit[1], hit[2] + n[2] * 0.9], PINK, 0.03, 0.15));
      }
    }
    drawn.add(lineSet(free, 0x4fe36a, 0.15), lineSet(blocked, 0xffffff, 0.15));
    stage.say(`${hits} of ${RAYS} rays hit a wall`);
  };

  if (stage.preview) {
    stage.tick((_dt, t) => {
      const [x, z] = wander(t, 8.5, 8.5, 0, 0.35);
      origin[0] = x;
      origin[2] = z;
      cast();
    });
  } else {
    cast();
    stage.hover(level.meshes, (p) => {
      origin[0] = p[0];
      origin[2] = p[2];
      cast();
    });
    stage.pick(level.meshes, (p) => {
      origin[0] = p[0];
      origin[2] = p[2];
      cast();
    });
  }
  return stage.dispose;
};

export default mount;
