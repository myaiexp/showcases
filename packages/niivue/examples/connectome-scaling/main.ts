// Node and Edge Size: nodeScale and edgeScale scale the balls and sticks of a loaded connectome
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { REGIONS } from '../../shared/meshes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Change the two scales.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: SLICE_TYPE.RENDER }));
  await nv.attachToCanvas(stage.canvas);

  const nodes = REGIONS.map((r, i) => ({ name: r.name, x: r.xyz[0], y: r.xyz[1], z: r.xyz[2], colorValue: 1 + (i % 3), sizeValue: 1 }));
  // A ring of edges plus a few cross links, all of strength 4.
  const edges = [...REGIONS.keys()].flatMap((i) => [
    { first: i, second: (i + 1) % REGIONS.length, colorValue: 4 },
    ...(i % 3 === 0 ? [{ first: i, second: (i + 5) % REGIONS.length, colorValue: 4 }] : []),
  ]);
  nv.loadConnectome({ name: 'ring', nodeColormap: 'warm', nodeColormapNegative: 'winter', edgeColormapNegative: 'winter', nodeMinColor: 0, nodeMaxColor: 3, nodeScale: 3, edgeColormap: 'winter', edgeMin: 1, edgeMax: 6, showLegend: !stage.preview, edgeScale: 0.5, nodes, edges });
  nv.setRenderAzimuthElevation(30, 20);

  const nodeScale = (v: number): void => nv.setMeshProperty(0, 'nodeScale', v);
  const edgeScale = (v: number): void => nv.setMeshProperty(0, 'edgeScale', v);
  stage.slider('Node scale', { min: 0.5, max: 8, step: 0.25, value: 3, onInput: nodeScale });
  stage.slider('Edge scale', { min: 0.1, max: 2, step: 0.1, value: 0.5, onInput: edgeScale });

  if (stage.preview) {
    stage.spin(nv, 20);
    stage.every(200, (i) => {
      nodeScale(3 + 2 * Math.sin(i / 6));
      edgeScale(0.7 + 0.5 * Math.sin(i / 9));
    });
  }

  stage.say('Node radius = sizeValue x nodeScale; edge radius = strength x edgeScale.');
  return stage.dispose;
};

export default mount;
