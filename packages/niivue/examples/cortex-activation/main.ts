// Activation on the Cortex: a statistical layer painted on both hemispheres, positive and negative
import { Niivue } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { cortex, REGIONS, vertexLayer } from '../../shared/meshes.ts';
import { createStage } from '../../shared/stage.ts';

/** A smooth t-like value: positive near sensory regions, negative near default-mode hubs. */
function activation(x: number, y: number, z: number): number {
  let t = 0;
  REGIONS.forEach((r, i) => {
    const d2 = (x - r.xyz[0]) ** 2 + (y - r.xyz[1]) ** 2 + (z - r.xyz[2]) ** 2;
    const sign = i >= 6 && i <= 9 ? -1 : 1;
    t += sign * 6 * Math.exp(-d2 / (2 * 14 * 14));
  });
  return t;
}

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag to rotate.' });
  const nv = stage.own(new Niivue({ ...stage.options, isColorbar: !stage.preview }));
  await nv.attachToCanvas(stage.canvas);

  // Each hemisphere carries a per-vertex layer: one value per vertex, mapped through colormaps.
  const sides = ['lh', 'rh'] as const;
  const meshes = await Promise.all(
    sides.map(async (side) => ({
      ...(await cortex(side)),
      rgba255: [150, 150, 160, 255],
      layers: [
        {
          ...(await vertexLayer(`${side}.tstat.mz3`, side, activation)),
          colormap: 'warm',
          colormapNegative: 'winter',
          useNegativeCmap: true,
          cal_min: 1.5,
          cal_max: 5,
          cal_minNeg: -5,
          cal_maxNeg: -1.5,
          opacity: 0.9,
          // The layer type also carries its frame and values, which loading fills in.
          frame4D: 0,
          nFrame4D: 1,
          values: [],
        },
      ],
    })),
  );
  await nv.loadMeshes(meshes);
  nv.setMeshShader(nv.meshes[0]!.id, 'Matte');
  nv.setMeshShader(nv.meshes[1]!.id, 'Matte');

  nv.setRenderAzimuthElevation(250, 15);
  stage.spin(nv, 30);
  stage.say('Sensory and motor cortex light up warm; the default-mode hubs go cool.');
  return stage.dispose;
};

export default mount;
