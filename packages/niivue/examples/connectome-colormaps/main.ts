// Connectome Colormaps: separate colormaps for nodes and edges, with negative values in a second one
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { REGIONS } from '../../shared/meshes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Pick colormaps for nodes and edges.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: SLICE_TYPE.RENDER }));
  await nv.attachToCanvas(stage.canvas);

  // Signed values: right-hemisphere regions are negative.
  const nodes = REGIONS.map((r, i) => ({ name: r.name, x: r.xyz[0], y: r.xyz[1], z: r.xyz[2], colorValue: (i % 2 === 0 ? 1 : -1) * (1 + (i % 4)), sizeValue: 1 }));
  const edges = REGIONS.flatMap((_, i) =>
    [1, 2, 3].map((d) => ({ first: i, second: (i + d) % REGIONS.length, colorValue: (i + d) % 3 === 0 ? -4 : 2 + ((i * d) % 4) })),
  );
  nv.loadConnectome({
    name: 'signed',
    nodeColormap: 'warm',
    nodeColormapNegative: 'winter',
    nodeMinColor: 0,
    nodeMaxColor: 4,
    nodeScale: 3,
    edgeColormap: 'warm',
    edgeColormapNegative: 'winter',
    edgeMin: 1,
    edgeMax: 6,
    showLegend: !stage.preview, edgeScale: 0.3,
    nodes,
    edges,
  });
  nv.setRenderAzimuthElevation(30, 20);

  const maps = ['warm', 'cool', 'viridis', 'plasma', 'hot', 'jet'];
  const options = maps.map((m) => ({ value: m, label: m }));
  stage.select('Nodes', { options, value: 'warm', onChange: (m) => nv.setMeshProperty(0, 'nodeColormap', m) });
  stage.select('Edges', { options, value: 'warm', onChange: (m) => nv.setMeshProperty(0, 'edgeColormap', m) });

  if (stage.preview) {
    stage.spin(nv, 18);
    stage.every(1500, (i) => {
      nv.setMeshProperty(0, 'nodeColormap', maps[i % maps.length]!);
      nv.setMeshProperty(0, 'edgeColormap', maps[(i + 2) % maps.length]!);
    });
  }

  stage.say('Positive values use the main colormap, negative ones the winter colormap.');
  return stage.dispose;
};

export default mount;
