// Brain Network: a ball-and-stick connectome of twelve regions inside a translucent cortex
import { Niivue } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { cortex, REGIONS } from '../../shared/meshes.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag to rotate. Node size is degree; edge colour is connection strength.' });
  const nv = stage.own(new Niivue({ ...stage.options, show3Dcrosshair: false }));
  await nv.attachToCanvas(stage.canvas);

  // Edges link homologous regions across hemispheres and the default-mode hubs to everything near them.
  const edges = [
    { first: 0, second: 1, colorValue: 6 },
    { first: 2, second: 3, colorValue: 6.5 },
    { first: 4, second: 5, colorValue: 5 },
    { first: 6, second: 7, colorValue: 5.5 },
    { first: 6, second: 8, colorValue: 4.5 },
    { first: 6, second: 9, colorValue: 4.5 },
    { first: 7, second: 10, colorValue: 3.5 },
    { first: 7, second: 11, colorValue: 3.5 },
    { first: 8, second: 9, colorValue: 3 },
    { first: 0, second: 4, colorValue: 2.5 },
    { first: 1, second: 5, colorValue: 2.5 },
    { first: 2, second: 8, colorValue: 3 },
    { first: 3, second: 9, colorValue: 3 },
    { first: 10, second: 11, colorValue: 4 },
  ];
  const degree = REGIONS.map((_, i) => edges.filter((e) => e.first === i || e.second === i).length);

  // A connectome is plain JSON: nodes in millimetres, edges by node index, colormaps and scales.
  nv.loadConnectome({
    name: 'resting-state network',
    nodeColormap: 'warm',
    nodeColormapNegative: 'winter',
    nodeMinColor: 1,
    nodeMaxColor: 4,
    nodeScale: 3,
    edgeColormap: 'cool',
    edgeColormapNegative: 'winter',
    edgeMin: 2,
    edgeMax: 7,
    edgeScale: 0.7,
    showLegend: !stage.preview,
    nodes: REGIONS.map((r, i) => ({
      name: r.name,
      x: r.xyz[0],
      y: r.xyz[1],
      z: r.xyz[2],
      colorValue: degree[i]!,
      sizeValue: 1 + degree[i]! / 2,
    })),
    edges,
  });

  // loadConnectome replaces every mesh, so the cortex is added after it, not before.
  const [lh, rh] = await Promise.all([cortex('lh'), cortex('rh')]);
  await nv.addMeshesFromUrl([
    { ...lh, rgba255: [180, 190, 215, 255], opacity: 0.18 },
    { ...rh, rgba255: [180, 190, 215, 255], opacity: 0.18 },
  ]);

  nv.setRenderAzimuthElevation(90, 25);
  stage.spin(nv);
  stage.say('Twelve regions of a resting-state network as a connectome: nodes are spheres, edges are cylinders.');
  return stage.dispose;
};

export default mount;
