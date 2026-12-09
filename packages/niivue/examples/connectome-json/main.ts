// A Connectome From JSON: loadConnectome draws nodes (balls) and edges (sticks) from a plain object
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { REGIONS } from '../../shared/meshes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag to rotate, scroll to zoom.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: SLICE_TYPE.RENDER }));
  await nv.attachToCanvas(stage.canvas);

  // Each node: a name, a position in mm, a colour value (mapped through nodeColormap) and a size.
  const nodes = REGIONS.map((r, i) => ({
    name: r.name,
    x: r.xyz[0],
    y: r.xyz[1],
    z: r.xyz[2],
    colorValue: i < 6 ? 1 : i < 10 ? 2 : 3, // 1 sensory, 2 default mode, 3 insula
    sizeValue: i < 6 ? 1.2 : 1,
  }));
  // Each edge: indices of two nodes and a strength that sets its colour and thickness.
  const edges = [
    [0, 1, 5], [2, 3, 6], [4, 5, 4], [0, 4, 3], [1, 5, 3], [2, 0, 2.5], [3, 1, 2.5],
    [6, 7, 5.5], [6, 8, 4], [6, 9, 4], [7, 8, 3], [7, 9, 3], [8, 9, 2.5],
    [10, 11, 4.5], [10, 0, 3], [11, 1, 3], [10, 7, 2.5], [11, 7, 2.5],
  ].map(([first, second, colorValue]) => ({ first: first!, second: second!, colorValue: colorValue! }));

  nv.loadConnectome({
    name: 'resting-state network',
    nodeColormap: 'warm',
    nodeColormapNegative: 'winter',
    nodeMinColor: 0,
    nodeMaxColor: 3,
    nodeScale: 3,
    edgeColormap: 'winter',
    edgeColormapNegative: 'winter',
    edgeMin: 2,
    edgeMax: 6,
    showLegend: !stage.preview, edgeScale: 0.5,
    nodes,
    edges,
  });
  nv.setRenderAzimuthElevation(30, 20);
  stage.spin(nv, 24);

  stage.say('Twelve named regions joined by weighted edges: the whole connectome is the JSON object above.');
  return stage.dispose;
};

export default mount;
