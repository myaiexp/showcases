// JSON.stringify and JSON.parse a navmesh, then path-find on the copy
import { DEFAULT_QUERY_FILTER, findPath, findRandomPoint, type NavMesh, type Vec3 } from 'navcat';
import { generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { CYAN, LIME, marker, ORANGE, pathLine, PINK } from '../../shared/draw.ts';
import { pathLength } from '../../shared/g-props.ts';
import { courtyard } from '../../shared/levels.ts';
import { navOptions } from '../../shared/options.ts';
import { mulberry32 } from '../../shared/random.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 30.7, 21.2],
    spin: 0.04,
    hint: 'Click twice to place start and end. The orange route is the original navmesh, the cyan one the parsed copy.',
  });
  const level = courtyard();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions());

  // A navmesh is plain data: it turns into a string and back, to save to disk or send over a network.
  const json = JSON.stringify(navMesh);
  const copy = JSON.parse(json) as NavMesh;
  stage.show(createNavMeshHelper(copy)); // drawn from the copy, not the original

  const startPin = stage.add(marker(LIME));
  const endPin = stage.add(marker(PINK));
  let routes = stage.add(pathLine([]));
  const update = (start: Vec3, end: Vec3): void => {
    stage.drop(routes);
    routes = stage.add(pathLine([]));
    const route = (mesh: NavMesh, color: number, radius: number, lift: number): Vec3[] => {
      const result = findPath(mesh, start, end, [0.5, 1, 0.5], DEFAULT_QUERY_FILTER);
      const points = result.success ? result.path.map((p) => p.position) : [];
      routes.add(pathLine(points, color, radius, lift));
      return points;
    };
    const original = route(navMesh, ORANGE, 0.1, 0.12);
    const parsed = route(copy, CYAN, 0.05, 0.25);
    startPin.position.set(...start);
    endPin.position.set(...end);
    stage.say(
      `${(json.length / 1024).toFixed(0)} KB of JSON; original ${pathLength(original).toFixed(2)} m, parsed copy ${pathLength(parsed).toFixed(2)} m`,
    );
  };

  const rand = mulberry32(8);
  const randomPoint = (): Vec3 => findRandomPoint(copy, DEFAULT_QUERY_FILTER, rand).position.slice() as Vec3;
  if (stage.preview) {
    update(randomPoint(), randomPoint());
    stage.every(2200, () => update(randomPoint(), randomPoint()));
  } else {
    let start: Vec3 = [-8, 0, 8];
    let end: Vec3 = [8, 0, -8];
    update(start, end);
    let next: 'start' | 'end' = 'start';
    stage.pick(level.meshes, (p) => {
      if (next === 'start') start = p;
      else end = p;
      next = next === 'start' ? 'end' : 'start';
      update(start, end);
    });
    stage.button('Save the JSON', () => {
      const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'navmesh.json';
      link.click();
      URL.revokeObjectURL(url);
    });
  }
  return stage.dispose;
};

export default mount;
