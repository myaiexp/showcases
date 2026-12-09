// The Legacy Connectome Format: parallel node arrays and a flat edge matrix
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { REGIONS } from '../../shared/meshes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag to rotate.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: SLICE_TYPE.RENDER }));
  await nv.attachToCanvas(stage.canvas);

  const n = REGIONS.length;
  // Edges are an n x n matrix in row-major order; only the upper triangle (column > row) is read.
  const edges = new Array<number>(n * n).fill(0);
  for (const [i, j, w] of [[0, 1, 5], [2, 3, 6], [4, 5, 4], [6, 7, 5], [8, 9, 4], [10, 11, 5], [0, 10, 3], [1, 11, 3], [7, 10, 2.5]] as const) edges[i * n + j] = w;

  nv.loadConnectome({
    name: 'legacy',
    nodeColormap: 'warm',
    edgeColormap: 'winter',
    nodeMinColor: 0,
    nodeMaxColor: 3,
    nodeScale: 3,
    edgeMin: 2,
    edgeMax: 6,
    showLegend: !stage.preview, edgeScale: 0.5,
    nodes: {
      names: REGIONS.map((r) => r.name),
      X: REGIONS.map((r) => r.xyz[0]),
      Y: REGIONS.map((r) => r.xyz[1]),
      Z: REGIONS.map((r) => r.xyz[2]),
      Color: REGIONS.map((_, i) => 1 + (i % 3)),
      Size: REGIONS.map(() => 1),
      prefilled: [],
    },
    edges,
  });
  nv.setRenderAzimuthElevation(30, 20);
  stage.spin(nv, 24);

  stage.say('Legacy layout: X, Y, Z, Color and Size arrays for nodes, one flat matrix for edges.');
  return stage.dispose;
};

export default mount;
