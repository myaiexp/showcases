// A navmesh written by hand, via polygonsToNavMeshTilePolys
import {
  addTile,
  type Box3,
  buildTile,
  createNavMesh,
  DEFAULT_QUERY_FILTER,
  findPath,
  findRandomPoint,
  polygonsToNavMeshTilePolys,
  polysToTileDetailMesh,
  type Vec3,
} from 'navcat';
import { createNavMeshHelper } from 'navcat/three';
import * as THREE from 'three';
import type { Mount } from '@/types.ts';
import { LIME, marker, ORANGE, pathLine, PINK } from '../../shared/draw.ts';
import { clay, FLOOR } from '../../shared/levels.ts';
import { mulberry32 } from '../../shared/random.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 20.1, 14.2],
    spin: 0.05,
    hint: 'No input geometry and no generation: eight quads round a hole, written out by hand. Click twice to path across them.',
  });

  // The polygons, as an outer and an inner ring of 8 corners each: vertices are flat x, y, z in
  // world space, and each polygon lists corner indices (clockwise seen from above, as navcat expects).
  const vertices: number[] = [];
  for (const radius of [8, 3.5]) {
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      vertices.push(Math.cos(angle) * radius, 0.35 * (1 + Math.cos(angle)) * (radius > 5 ? 1 : 0.5), Math.sin(angle) * radius);
    }
  }
  const polygons = Array.from({ length: 8 }, (_, i) => ({
    vertices: [i, 8 + i, 8 + ((i + 1) % 8), (i + 1) % 8],
    flags: 1, // the default query filter lets flag 1 through
    area: 0,
  }));
  const bounds: Box3 = [-8, 0, -8, 8, 0.7, 8];

  // Neighbours between polygons are worked out from the shared edges; the detail mesh is a plain fan.
  const tilePolys = polygonsToNavMeshTilePolys(polygons, vertices, 0, bounds);
  const detailMesh = polysToTileDetailMesh(tilePolys.polys);

  const navMesh = createNavMesh();
  navMesh.tileWidth = 16;
  navMesh.tileHeight = 16;
  navMesh.origin[0] = bounds[0];
  navMesh.origin[1] = bounds[1];
  navMesh.origin[2] = bounds[2];
  addTile(
    navMesh,
    buildTile({
      bounds,
      vertices: tilePolys.vertices,
      polys: tilePolys.polys,
      detailMeshes: detailMesh.detailMeshes,
      detailVertices: detailMesh.detailVertices,
      detailTriangles: detailMesh.detailTriangles,
      tileX: 0,
      tileY: 0,
      tileLayer: 0,
      cellSize: 0.25,
      cellHeight: 0.25,
      walkableHeight: 2,
      walkableRadius: 0.3,
      walkableClimb: 0.5,
    }),
  );

  // A floor drawn under the polygons, only so there is something to click.
  const floor = new THREE.BufferGeometry();
  const tris: number[] = [];
  for (const p of tilePolys.polys) for (let k = 2; k < p.vertices.length; k++) tris.push(p.vertices[0]!, p.vertices[k - 1]!, p.vertices[k]!);
  floor.setAttribute('position', new THREE.Float32BufferAttribute(tilePolys.vertices, 3));
  floor.setIndex(tris);
  const ground = stage.add(new THREE.Mesh(floor, clay(FLOOR)));
  (ground.material as THREE.Material).side = THREE.DoubleSide;
  stage.show(createNavMeshHelper(navMesh));

  const startPin = stage.add(marker(LIME));
  const endPin = stage.add(marker(PINK));
  let route = stage.add(pathLine([]));
  const update = (start: Vec3, end: Vec3): void => {
    const result = findPath(navMesh, start, end, [0.8, 1, 0.8], DEFAULT_QUERY_FILTER);
    stage.drop(route);
    const points = result.success ? result.path.map((p) => p.position) : [];
    route = stage.add(pathLine(points, ORANGE, 0.09));
    startPin.position.set(...start);
    endPin.position.set(...end);
    stage.say(`${tilePolys.polys.length} hand-written polygons; findPath: ${points.length} corner points`);
  };

  const rand = mulberry32(5);
  const randomPoint = (): Vec3 => findRandomPoint(navMesh, DEFAULT_QUERY_FILTER, rand).position.slice() as Vec3;
  if (stage.preview) {
    update(randomPoint(), randomPoint());
    stage.every(2200, () => update(randomPoint(), randomPoint()));
  } else {
    let start: Vec3 = [7, 0.6, 0.5];
    let next: 'start' | 'end' = 'end';
    update(start, [-7, 0.1, -0.5]);
    stage.pick([ground], (p) => {
      if (next === 'end') update(start, p);
      else start = p;
      next = next === 'end' ? 'start' : 'end';
    });
  }
  return stage.dispose;
};

export default mount;
