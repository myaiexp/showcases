// Edge Thresholds: edgeMin hides weak edges, edgeMax sets where the colormap ends
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { REGIONS } from '../../shared/meshes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Raise edgeMin: weaker edges disappear.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: SLICE_TYPE.RENDER }));
  await nv.attachToCanvas(stage.canvas);

  const nodes = REGIONS.map((r) => ({ name: r.name, x: r.xyz[0], y: r.xyz[1], z: r.xyz[2], colorValue: 2, sizeValue: 1 }));
  // Every pair gets a strength from 1 to 6, deterministic from the two indices.
  const edges = REGIONS.flatMap((_, i) =>
    REGIONS.slice(i + 1).map((__, k) => ({ first: i, second: i + 1 + k, colorValue: 1 + ((i * 7 + k * 5) % 6) })),
  );
  nv.loadConnectome({ name: 'all pairs', nodeColormap: 'warm', nodeColormapNegative: 'winter', edgeColormapNegative: 'winter', nodeMinColor: 0, nodeMaxColor: 3, nodeScale: 2.5, edgeColormap: 'warm', edgeMin: 1, edgeMax: 6, showLegend: !stage.preview, edgeScale: 0.25, nodes, edges });
  nv.setRenderAzimuthElevation(30, 20);

  const edgeMin = (v: number): void => {
    nv.setMeshProperty(0, 'edgeMin', v);
    stage.say(`Only edges of strength ${v.toFixed(1)} or more are drawn.`);
  };
  stage.slider('edgeMin', { min: 0.5, max: 6, step: 0.5, value: 1, onInput: edgeMin });
  stage.slider('edgeMax', { min: 2, max: 10, step: 0.5, value: 6, onInput: (v) => nv.setMeshProperty(0, 'edgeMax', v) });

  if (stage.preview) {
    stage.spin(nv, 18);
    stage.every(500, (i) => edgeMin(1 + (i % 10) * 0.5));
  }
  return stage.dispose;
};

export default mount;
