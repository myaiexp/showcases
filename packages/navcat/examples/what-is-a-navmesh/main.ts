// What a navmesh is: level geometry, the walkable polygons over it, and their graph
import { generateSoloNavMesh } from 'navcat/blocks';
import {
  createNavMeshHelper,
  createNavMeshLinksHelper,
  createNavMeshPortalsHelper,
  type DebugObject,
  getPositionsAndIndices,
} from 'navcat/three';
import type { Mount } from '@/types.ts';
import { courtyard } from '../../shared/levels.ts';
import { navOptions } from '../../shared/options.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [10, 15, 12], spin: 0.06 });
  const level = courtyard();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions());

  // What the navmesh holds: tiles of convex polygons, and a graph of nodes joined by links.
  const tile = Object.values(navMesh.tiles)[0]!;
  const polys = tile.polys.length;
  const vertices = tile.vertices.length / 3;
  const links = navMesh.links.filter((l) => l.allocated).length;

  const views: [string, () => DebugObject[]][] = [
    [`the level: ${indices.length / 3} triangles, walls and floors alike`, () => []],
    [`the navmesh: ${polys} convex polygons over ${vertices} vertices`, () => [stage.show(createNavMeshHelper(navMesh))]],
    [
      `the graph: ${navMesh.nodes.length} nodes, ${links} links between neighbours`,
      () => [stage.show(createNavMeshHelper(navMesh)), stage.show(createNavMeshLinksHelper(navMesh))],
    ],
    [
      'portals: the shared edges a path may pass through',
      () => [stage.show(createNavMeshHelper(navMesh)), stage.show(createNavMeshPortalsHelper(navMesh))],
    ],
  ];

  let shown: DebugObject[] = [];
  let index = 0;
  const show = (i: number): void => {
    index = i % views.length;
    for (const s of shown) stage.drop(s);
    const [label, make] = views[index]!;
    shown = make();
    stage.say(label);
  };
  show(0);
  let auto = true;
  stage.every(2500, () => auto && show(index + 1));
  stage.select('view', {
    options: views.map(([label], value) => ({ value, label: label.split(':')[0]! })),
    onChange: (v) => {
      auto = false;
      show(v);
    },
  });
  return stage.dispose;
};

export default mount;
