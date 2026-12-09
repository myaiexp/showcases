// Colormap Picker: colormaps() lists the built-in maps and setColormap applies one
import { Niivue, SHOW_RENDER } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Pick any of the built-in colormaps.' });
  // Cards load a 2 mm copy of the brain, which keeps software WebGL quick.
  const brain = stage.preview ? await mniLowRes() : { url: MNI152 };
  // Cards leave out the 3D tile, the slow part of a multiplanar draw.
  const nv = stage.own(
    new Niivue({
      ...stage.options,
      multiplanarShowRender: stage.preview ? SHOW_RENDER.NEVER : SHOW_RENDER.AUTO,
      isColorbar: true,
    }),
  );
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ ...brain, colormap: 'gray' }]);

  // The list of names, ready for a menu. Maps other examples added are left out.
  const names = nv.colormaps().filter((name) => !name.startsWith('nvg-'));
  const apply = (name: string): void => {
    nv.setColormap(nv.volumes[0]!.id, name);
    stage.say(`setColormap(id, '${name}')`);
  };
  stage.select('Colormap', { options: names.map((n) => ({ value: n, label: n })), value: 'gray', onChange: apply });

  const showy = ['viridis', 'plasma', 'inferno', 'turbo', 'hot', 'cividis', 'cool', 'jet'];
  stage.every(1500, (i) => {
    if (stage.preview) apply(showy[i % showy.length]!);
  });

  stage.say(`${names.length} built-in colormaps.`);
  return stage.dispose;
};

export default mount;
