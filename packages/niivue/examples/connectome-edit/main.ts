// Add and Remove Nodes: edit a loaded connectome with addConnectomeNode, addConnectomeEdge and their delete twins
import { Niivue, SLICE_TYPE, type NVMesh } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { REGIONS } from '../../shared/meshes.ts';

// The connectome mesh has these editing methods; the package types it as a plain NVMesh.
interface Editable {
  addConnectomeNode(node: { name: string; x: number; y: number; z: number; colorValue: number; sizeValue: number }): void;
  deleteConnectomeNode(node: unknown): void;
  addConnectomeEdge(first: number, second: number, colorValue: number): unknown;
  nodes: unknown[];
}

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Add a node at a random place, or delete the last one.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: SLICE_TYPE.RENDER }));
  await nv.attachToCanvas(stage.canvas);

  const base = REGIONS.slice(0, 6);
  const nodes = base.map((r) => ({ name: r.name, x: r.xyz[0], y: r.xyz[1], z: r.xyz[2], colorValue: 1, sizeValue: 1 }));
  const edges = [[0, 1], [2, 3], [4, 5], [0, 4]].map(([first, second]) => ({ first: first!, second: second!, colorValue: 4 }));
  nv.loadConnectome({ name: 'editable', nodeColormap: 'warm', nodeColormapNegative: 'winter', edgeColormapNegative: 'winter', nodeMinColor: 0, nodeMaxColor: 3, nodeScale: 3, edgeColormap: 'winter', edgeMin: 1, edgeMax: 6, showLegend: !stage.preview, edgeScale: 0.5, nodes, edges });
  nv.setRenderAzimuthElevation(30, 20);

  const mesh = nv.meshes[0] as NVMesh & Editable;
  let seed = 1;
  const rand = (): number => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const add = (): void => {
    const i = mesh.nodes.length;
    mesh.addConnectomeNode({ name: `new ${i}`, x: (rand() - 0.5) * 100, y: (rand() - 0.5) * 120, z: rand() * 70 - 10, colorValue: 2, sizeValue: 1 });
    mesh.addConnectomeEdge(i, Math.floor(rand() * i), 4);
    mesh.updateMesh(nv.gl); // rebuild the balls and sticks
    nv.drawScene();
    stage.say(`${mesh.nodes.length} nodes.`);
  };
  const remove = (): void => {
    if (mesh.nodes.length <= 6) return;
    mesh.deleteConnectomeNode(mesh.nodes[mesh.nodes.length - 1]); // also removes its edges
    nv.drawScene();
    stage.say(`${mesh.nodes.length} nodes.`);
  };
  stage.button('Add node', { onClick: add });
  stage.button('Delete last node', { onClick: remove });

  if (stage.preview) {
    stage.spin(nv, 20);
    stage.every(700, (i) => (i % 12 < 6 ? add() : remove()));
  }
  stage.say('Six regions to start with; nodes join and leave as the connectome is edited.');
  return stage.dispose;
};

export default mount;
