// Roads, mud and water: two query filters price areas differently, routes split
import {
  findPath,
  getNodeByRef,
  markBoxArea,
  markConvexPolyArea,
  type NavMesh,
  type NodeRef,
  type QueryFilter,
  type Vec3,
} from 'navcat';
import { createNavMeshHelper, getPositionsAndIndices } from 'navcat/three';
import type * as THREE from 'three';
import type { Mount } from '@/types.ts';
import { agentBody, CYAN, ORANGE, pathLine } from '../../shared/draw.ts';
import { follower } from '../../shared/follow.ts';
import { level, pillar, slab } from '../../shared/levels.ts';
import { mulberry32 } from '../../shared/random.ts';
import { createStage } from '../../shared/stage.ts';
import { buildWithAreas } from './area-build.ts';

const ROAD = 2;
const MUD = 3;
const WATER = 4;

/** A flat quad `width` wide from a to b, as markConvexPolyArea's flat [x, y, z, ...] vertex list. */
const strip = (a: [number, number], b: [number, number], width: number): number[] => {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const nx = (-(b[1] - a[1]) / len) * (width / 2);
  const nz = ((b[0] - a[0]) / len) * (width / 2);
  return [a[0] + nx, 0, a[1] + nz, b[0] + nx, 0, b[1] + nz, b[0] - nx, 0, b[1] - nz, a[0] - nx, 0, a[1] - nz];
};

/** Cost = distance × the area's multiplier; an Infinity multiplier makes the area impassable. */
const priced = (multiplier: Record<number, number>): QueryFilter => {
  const of = (navMesh: NavMesh, ref: NodeRef): number => multiplier[getNodeByRef(navMesh, ref).area] ?? 1;
  return {
    passFilter: (ref, navMesh) => of(navMesh, ref) < Infinity,
    getCost: (pa, pb, navMesh, _prev, cur) => Math.hypot(pb[0] - pa[0], pb[1] - pa[1], pb[2] - pa[2]) * of(navMesh, cur),
  };
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 19, 15],
    spin: 0.03,
    hint: 'Violet road, olive mud, teal river. Orange walks (road cheap, mud dear, water barred); cyan wades. Click to send orange.',
  });
  const field = level([slab(24, 16), pillar(0.5, 2, -9, -5), pillar(0.5, 2, 7, 6), pillar(0.4, 2, 9.5, -6.5)]);
  stage.add(field.group);
  const [positions, indices] = getPositionsAndIndices(field.meshes);

  const navMesh = buildWithAreas(positions, indices, (chf) => {
    markBoxArea([-0.9, -1, -8, 1.3, 1, 8], WATER, chf); // a river running north to south
    markBoxArea([-7.5, -1, -2.5, -3, 1, 2], MUD, chf);
    markBoxArea([3, -1, 0.5, 8.5, 1, 7.5], MUD, chf);
    // the road runs along the north edge and is marked last, so where it meets the river it bridges it
    const bends: [number, number][] = [[-12, -3.5], [-4, -6], [4, -6], [12, -3.5]];
    for (let i = 1; i < bends.length; i++) markConvexPolyArea(strip(bends[i - 1]!, bends[i]!, 1.8), -1, 1, ROAD, chf);
  });
  stage.show(createNavMeshHelper(navMesh));

  const walker = priced({ 0: 1, [ROAD]: 0.35, [MUD]: 6, [WATER]: Infinity });
  const wader = priced({ 0: 1, [ROAD]: 1, [MUD]: 1, [WATER]: 1.2 });

  const travellers = [
    { filter: walker, color: ORANGE },
    { filter: wader, color: CYAN },
  ].map((t) => ({
    ...t,
    body: stage.add(agentBody(0.3, 1.1, t.color)),
    walk: follower(3.2),
    line: null as THREE.Group | null,
  }));
  const rand = mulberry32(2);
  let east = false;
  const trip = (from: Vec3, to: Vec3): void => {
    const costs: string[] = [];
    for (const t of travellers) {
      const result = findPath(navMesh, from, to, [1, 1, 1], t.filter);
      const points = result.path.map((p) => p.position);
      stage.drop(t.line);
      t.line = stage.add(pathLine(points, t.color, 0.06, 0.15));
      t.walk.reset(points);
      let length = 0;
      for (let i = 1; i < points.length; i++) {
        const [a, b] = [points[i - 1]!, points[i]!];
        length += Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      }
      costs.push(length.toFixed(1));
    }
    stage.say(`walker ${costs[0]} m along the road and bridge · wader ${costs[1]} m straight through`);
  };
  const next = (): void => {
    east = !east;
    // both ends in the south, far from the bridge in the north: a straight line would cross open water
    const z1 = 2.5 + rand() * 4.5;
    const z2 = 2.5 + rand() * 4.5;
    trip(east ? [-11, 0, z1] : [11, 0, z1], east ? [11, 0, z2] : [-11, 0, z2]);
  };
  next();
  stage.pick(field.meshes, (p) => trip(travellers[0]!.walk.position, p));

  let wait = 0;
  stage.tick((dt) => {
    for (const t of travellers) {
      t.walk.step(dt);
      t.body.position.set(...t.walk.position);
      t.body.rotation.y = t.walk.heading;
    }
    if (travellers.every((t) => t.walk.done) && (wait += dt) > 1) {
      wait = 0;
      next();
    }
  });
  return stage.dispose;
};

export default mount;
