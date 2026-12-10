// Sliding crates force their navmesh tiles to rebuild; the crowd re-routes
import * as THREE from 'three';
import {
  addTile,
  type Box3,
  calculateMeshBounds,
  createFindNearestPolyResult,
  createNavMesh,
  DEFAULT_QUERY_FILTER,
  findNearestPoly,
  findRandomPoint,
  removeTile,
  type Vec3,
} from 'navcat';
import { crowd } from 'navcat/blocks';
import { createNavMeshTileHelper, type DebugObject, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { agentBody, face, PALETTE } from '../../shared/draw.ts';
import { block, plaza } from '../../shared/levels.ts';
import { mulberry32 } from '../../shared/random.ts';
import { createStage } from '../../shared/stage.ts';
import { buildCrateTile, cellSize, type Crate, markStatic, tileSizeWorld } from './tile-builder.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 22, 18],
    spin: 0.04,
    hint: 'Orange crates slide on fixed tracks; each tile they touch is rebuilt. Click to send the crowd somewhere.',
  });
  const level = plaza(4);
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const input = markStatic(positions, indices);

  // A tiled navmesh laid over the level's bounds.
  const bounds: Box3 = calculateMeshBounds([0, 0, 0, 0, 0, 0], positions, indices);
  const origin: Vec3 = [bounds[0], bounds[1], bounds[2]];
  const navMesh = createNavMesh();
  navMesh.tileWidth = tileSizeWorld;
  navMesh.tileHeight = tileSizeWorld;
  navMesh.origin = [...origin];
  const tilesX = Math.ceil((bounds[3] - bounds[0]) / tileSizeWorld);
  const tilesY = Math.ceil((bounds[5] - bounds[2]) / tileSizeWorld);

  // Four crates sliding back and forth on their own tracks.
  const tracks = [
    { from: [-8, -3], to: [8, -3], speed: 0.5 },
    { from: [-3, -8], to: [-3, 8], speed: 0.37 },
    { from: [4, 8], to: [4, -8], speed: 0.43 },
    { from: [8, 6], to: [-8, 6], speed: 0.31 },
  ];
  const crates: Crate[] = tracks.map(() => ({ center: [0, 0.6, 0], half: [0.9, 0.6, 0.9] }));
  const crateMeshes = crates.map(() => stage.add(block(1.8, 1.2, 1.8, 0, 0, 0, 0xe08a3c)));

  const helpers = new Map<string, DebugObject>();
  const rebuild = (tx: number, ty: number): void => {
    const key = `${tx},${ty}`;
    stage.drop(helpers.get(key));
    helpers.delete(key);
    const tile = buildCrateTile(input, crates, origin, tx, ty);
    if (tile) {
      addTile(navMesh, tile); // replaces the tile at (tx, ty)
      helpers.set(key, stage.show(createNavMeshTileHelper(tile)));
    } else {
      removeTile(navMesh, tx, ty, 0);
    }
  };

  // The tiles a crate's footprint touches, padded by the border each tile reads past its edge.
  const pad = (0.3 / cellSize + 3) * cellSize;
  const touched = (c: Crate, into: Set<string>): void => {
    const x0 = Math.floor((c.center[0] - c.half[0] - pad - origin[0]) / tileSizeWorld);
    const x1 = Math.floor((c.center[0] + c.half[0] + pad - origin[0]) / tileSizeWorld);
    const y0 = Math.floor((c.center[2] - c.half[2] - pad - origin[2]) / tileSizeWorld);
    const y1 = Math.floor((c.center[2] + c.half[2] + pad - origin[2]) / tileSizeWorld);
    for (let x = Math.max(0, x0); x <= Math.min(tilesX - 1, x1); x++) {
      for (let y = Math.max(0, y0); y <= Math.min(tilesY - 1, y1); y++) into.add(`${x},${y}`);
    }
  };

  let clock = 0;
  const placeCrates = (): void => {
    tracks.forEach((t, i) => {
      const k = 0.5 - 0.5 * Math.cos(clock * t.speed * 2);
      crates[i]!.center[0] = t.from[0]! + (t.to[0]! - t.from[0]!) * k;
      crates[i]!.center[2] = t.from[1]! + (t.to[1]! - t.from[1]!) * k;
      crateMeshes[i]!.position.set(crates[i]!.center[0], 0.6, crates[i]!.center[2]);
    });
  };
  placeCrates();
  for (let x = 0; x < tilesX; x++) for (let y = 0; y < tilesY; y++) rebuild(x, y);

  // A crowd wandering between random points; corridors through rebuilt tiles are re-planned.
  const rand = mulberry32(8);
  const people = crowd.create(0.4);
  const nearest = createFindNearestPolyResult();
  const wander = (id: string): void => {
    const goal = findRandomPoint(navMesh, DEFAULT_QUERY_FILTER, rand);
    if (goal.success) crowd.requestMoveTarget(people, id, goal.nodeRef, goal.position);
  };
  const bodies = new Map<string, THREE.Object3D>();
  for (let i = 0; i < (stage.preview ? 8 : 20); i++) {
    const start = findRandomPoint(navMesh, DEFAULT_QUERY_FILTER, rand);
    const id = crowd.addAgent(people, navMesh, [...start.position], {
      radius: 0.3,
      height: 1.1,
      maxAcceleration: 10,
      maxSpeed: 2.4,
      collisionQueryRange: 2,
      separationWeight: 1,
      updateFlags: crowd.CrowdUpdateFlags.ANTICIPATE_TURNS | crowd.CrowdUpdateFlags.OBSTACLE_AVOIDANCE,
      queryFilter: DEFAULT_QUERY_FILTER,
    });
    bodies.set(id, stage.add(agentBody(0.3, 1.1, PALETTE[i % PALETTE.length]!)));
    wander(id);
  }

  let rebuilt = 0;
  stage.every(stage.preview ? 500 : 250, () => {
    const dirty = new Set<string>();
    for (const c of crates) touched(c, dirty); // where the crates were
    placeCrates();
    for (const c of crates) touched(c, dirty); // and where they are now
    for (const key of dirty) {
      const [tx, ty] = key.split(',').map(Number) as [number, number];
      rebuild(tx, ty);
    }
    rebuilt = dirty.size;
    stage.say(`${tilesX}×${tilesY} tiles; ${rebuilt} rebuilt this update with the crates rasterized as solid boxes`);
  });

  stage.tick((dt) => {
    clock += dt;
    crowd.update(people, navMesh, dt);
    for (const [id, body] of bodies) {
      const agent = people.agents[id]!;
      body.position.set(...agent.position);
      face(body, agent.velocity);
      const stuck = agent.targetState === crowd.AgentTargetState.FAILED;
      if (stuck || crowd.isAgentAtTarget(people, id, 0.6)) wander(id);
    }
  });

  // Full view: click to send everyone to a spot.
  stage.pick(level.meshes, (p) => {
    findNearestPoly(nearest, navMesh, p, [1, 1, 1], DEFAULT_QUERY_FILTER);
    if (!nearest.success) return;
    for (const id of bodies.keys()) crowd.requestMoveTarget(people, id, nearest.nodeRef, nearest.position);
  });
  return stage.dispose;
};

export default mount;
