// Show and drop navcat/three helpers; each DebugObject disposes itself
import { generateTiledNavMesh } from 'navcat/blocks';
import {
  createNavMeshBvTreeHelper,
  createNavMeshHelper,
  createNavMeshLinksHelper,
  createNavMeshPortalsHelper,
  type DebugObject,
  getPositionsAndIndices,
} from 'navcat/three';
import type { Mount } from '@/types.ts';
import { courtyard } from '../../shared/levels.ts';
import { tiledOptions } from '../../shared/options.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 29.5, 20.1], spin: 0.06 });
  const level = courtyard();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateTiledNavMesh({ positions, indices }, tiledOptions(40));

  // Each helper is a DebugObject: `object` goes in the scene, `dispose()` frees its geometries and materials.
  const makers: [string, () => DebugObject][] = [
    ['navmesh', () => stage.show(createNavMeshHelper(navMesh))],
    ['links', () => stage.show(createNavMeshLinksHelper(navMesh))],
    ['bv tree', () => stage.show(createNavMeshBvTreeHelper(navMesh))],
    ['portals', () => stage.show(createNavMeshPortalsHelper(navMesh))],
  ];
  const live = new Map<string, DebugObject>();
  const set = (name: string, on: boolean): void => {
    const existing = live.get(name);
    if (!on && existing) {
      stage.drop(existing); // takes it out of the scene and calls its dispose()
      live.delete(name);
    } else if (on && !existing) {
      const made = makers.find(([n]) => n === name)![1]();
      live.set(name, made);
    }
    stage.say(`shown: ${[...live.keys()].join(', ') || 'nothing'} (${makers.length - live.size} disposed)`);
  };

  set('navmesh', true);
  const controls = makers.map(([name]) => stage.toggle(name, { checked: name === 'navmesh', onChange: (on) => set(name, on) }));
  // a card turns the helpers on and off in turn
  if (!controls[0]) {
    const STEPS = [['links'], ['links', 'bv tree'], ['bv tree', 'portals'], ['portals'], []];
    stage.every(1600, (i) => {
      const on = STEPS[i % STEPS.length]!;
      for (const [name] of makers.slice(1)) set(name, on.includes(name));
    });
  }
  return stage.dispose;
};

export default mount;
