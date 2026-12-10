// createNavMeshOffMeshConnectionsHelper: arcs, rings, arrows
import { addOffMeshConnection, isOffMeshConnectionConnected, OffMeshConnectionDirection, removeOffMeshConnection } from 'navcat';
import { generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, createNavMeshOffMeshConnectionsHelper, type DebugObject, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { islands } from '../../shared/levels-extra.ts';
import { navOptions } from '../../shared/options.ts';
import { createStage } from '../../shared/stage.ts';

const SETTINGS: [number, OffMeshConnectionDirection][] = [
  [0.3, OffMeshConnectionDirection.BIDIRECTIONAL],
  [0.6, OffMeshConnectionDirection.BIDIRECTIONAL],
  [1.0, OffMeshConnectionDirection.START_TO_END],
  [1.4, OffMeshConnectionDirection.START_TO_END],
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [1, 18.9, 15.3],
    target: [1, 0, 0],
    spin: 0.04,
    hint: 'The helper draws each connection as an arc with a ring at both ends; a one-way connection gets an arrow and a red end ring.',
  });
  const level = islands();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions());
  stage.show(createNavMeshHelper(navMesh));

  let radius = 0.5;
  let direction: OffMeshConnectionDirection = OffMeshConnectionDirection.BIDIRECTIONAL;
  let ids: number[] = [];
  let helper: DebugObject | null = null;
  const rebuild = (): void => {
    for (const id of ids) removeOffMeshConnection(navMesh, id);
    ids = level.hops.map(([start, end]) => addOffMeshConnection(navMesh, { start, end, radius, direction, flags: 1, area: 0 }));
    stage.drop(helper);
    helper = stage.show(createNavMeshOffMeshConnectionsHelper(navMesh));
    const connected = ids.filter((id) => isOffMeshConnectionConnected(navMesh, id)).length;
    const way = direction === OffMeshConnectionDirection.BIDIRECTIONAL ? 'BIDIRECTIONAL' : 'START_TO_END';
    stage.say(`radius ${radius.toFixed(1)}, ${way}: ${connected} of ${ids.length} connected`);
  };

  rebuild();
  const slider = stage.slider('radius', { min: 0.1, max: 1.6, step: 0.1, value: radius, onInput: (v) => ((radius = v), rebuild()) });
  stage.select<OffMeshConnectionDirection>('direction', {
    options: [
      { value: OffMeshConnectionDirection.BIDIRECTIONAL, label: 'BIDIRECTIONAL' },
      { value: OffMeshConnectionDirection.START_TO_END, label: 'START_TO_END' },
    ],
    value: direction,
    onChange: (v) => ((direction = v), rebuild()),
  });
  if (!slider) {
    stage.every(2000, (i) => {
      [radius, direction] = SETTINGS[i % SETTINGS.length]!;
      rebuild();
    });
  }
  return stage.dispose;
};

export default mount;
