// CT Colormaps: the ct_* colormaps window Hounsfield units for bone, brain, vessels and more
import { Niivue, SHOW_RENDER } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { ctHead } from '../../shared/phantoms.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Pick a CT colormap and compare what each one shows.' });
  // Cards leave out the 3D tile, the slow part of a multiplanar draw.
  const nv = stage.own(
    new Niivue({
      ...stage.options,
      multiplanarShowRender: stage.preview ? SHOW_RENDER.NEVER : SHOW_RENDER.AUTO,
      isColorbar: true,
    }),
  );
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ ...(await ctHead()), colormap: 'ct_brain' }]);
  nv.moveCrosshairInVox(0, 10, 10);

  const ctMaps = nv.colormaps().filter((name) => name.startsWith('ct_'));
  const apply = (name: string): void => {
    nv.setColormap(nv.volumes[0]!.id, name);
    stage.say(`setColormap(id, '${name}')`);
  };
  stage.select('CT colormap', { options: ctMaps.map((n) => ({ value: n, label: n })), value: 'ct_brain', onChange: apply });

  const cycle = ['ct_brain', 'ct_bones', 'ct_soft_tissue', 'ct_skull', 'ct_head'];
  stage.every(1500, (i) => {
    if (stage.preview) apply(cycle[i % cycle.length]!);
  });

  return stage.dispose;
};

export default mount;
