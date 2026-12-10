// offMeshConnectionAttachments: the polygons a connection linked to
import { addOffMeshConnection, OffMeshConnectionDirection } from 'navcat';
import { generateSoloNavMesh } from 'navcat/blocks';
import {
  createNavMeshHelper,
  createNavMeshOffMeshConnectionsHelper,
  createNavMeshPolyHelper,
  type DebugObject,
  getPositionsAndIndices,
} from 'navcat/three';
import type { Mount } from '@/types.ts';
import { islands } from '../../shared/levels-extra.ts';
import { navOptions } from '../../shared/options.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [1, 18.9, 15.3],
    target: [1, 0, 0],
    spin: 0.04,
    hint: 'Pick a connection: the polygon at its start lights lime and the one at its end pink.',
  });
  const level = islands();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions());
  stage.show(createNavMeshHelper(navMesh));

  const ids = level.hops.map(([start, end]) =>
    addOffMeshConnection(navMesh, {
      start,
      end,
      radius: 0.5,
      direction: OffMeshConnectionDirection.BIDIRECTIONAL,
      flags: 1,
      area: 0,
    }),
  );
  stage.show(createNavMeshOffMeshConnectionsHelper(navMesh));

  let lit: DebugObject[] = [];
  const show = (index: number): void => {
    for (const old of lit) stage.drop(old);
    // Once linked, the connection records which polygon node each end attached to.
    const attachment = navMesh.offMeshConnectionAttachments[ids[index]!];
    if (!attachment) {
      lit = [];
      stage.say(`connection ${ids[index]}: not attached to any polygon`);
      return;
    }
    lit = [
      stage.show(createNavMeshPolyHelper(navMesh, attachment.startPolyNode, [0.6, 1, 0.2])),
      stage.show(createNavMeshPolyHelper(navMesh, attachment.endPolyNode, [1, 0.25, 0.55])),
    ];
    stage.say(`connection ${ids[index]}: start polygon node ${attachment.startPolyNode}, end polygon node ${attachment.endPolyNode}`);
  };

  show(0);
  const picker = stage.select<number>('connection', {
    options: ids.map((id, i) => ({ value: i, label: `connection ${id}` })),
    value: 0,
    onChange: show,
  });
  if (!picker) stage.every(1800, (i) => show(i % ids.length));
  return stage.dispose;
};

export default mount;
