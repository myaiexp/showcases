// Connectome Over the Cortex: loadConnectome first, then addMeshesFromUrl for the surfaces around it
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { cortex, REGIONS } from '../../shared/meshes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag to rotate, scroll to zoom.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: SLICE_TYPE.RENDER }));
  await nv.attachToCanvas(stage.canvas);

  const nodes = REGIONS.map((r, i) => ({ name: r.name, x: r.xyz[0], y: r.xyz[1], z: r.xyz[2], colorValue: 1 + (i % 3), sizeValue: 1 }));
  const edges = [[0, 1], [2, 3], [4, 5], [6, 7], [8, 9], [10, 11], [0, 4], [1, 5], [6, 8], [7, 9]].map(([first, second]) => ({ first: first!, second: second!, colorValue: 4 }));
  nv.loadConnectome({ name: 'network', nodeColormap: 'warm', nodeColormapNegative: 'winter', edgeColormapNegative: 'winter', nodeMinColor: 0, nodeMaxColor: 3, nodeScale: 3, edgeColormap: 'winter', edgeMin: 1, edgeMax: 6, showLegend: !stage.preview, edgeScale: 0.5, nodes, edges });

  // loadConnectome empties the mesh list, so the surfaces come second.
  await nv.addMeshesFromUrl([
    { ...(await cortex('lh')), rgba255: [220, 200, 190, 255], opacity: 0.2 },
    { ...(await cortex('rh')), rgba255: [220, 200, 190, 255], opacity: 0.2 },
  ]);
  nv.setRenderAzimuthElevation(40, 20);
  stage.spin(nv, 20);

  stage.say('Twelve network nodes drawn inside two translucent hemispheres.');
  return stage.dispose;
};

export default mount;
