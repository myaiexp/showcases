// Load From a File: loadFromFile reads a browser File and picks the format from its name
import { Niivue, SHOW_RENDER } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { ballBytes } from './ball.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'A File made in code, as an <input type=file> or a drop would give.' });
  // Cards leave out the 3D tile, the slow part of a multiplanar draw.
  const nv = stage.own(
    new Niivue({
      ...stage.options,
      multiplanarShowRender: stage.preview ? SHOW_RENDER.NEVER : SHOW_RENDER.AUTO,
    }),
  );
  await nv.attachToCanvas(stage.canvas);

  // A File needs only its bytes and a name; the extension selects the parser.
  const file = new File([ballBytes()], 'ball.nii');
  await nv.loadFromFile(file);
  nv.setColormap(nv.volumes[0]!.id, 'inferno');

  stage.every(450, (i) => {
    if (stage.preview) nv.moveCrosshairInVox(0, i % 40 < 20 ? 1 : -1, i % 60 < 30 ? 1 : -1);
  });

  stage.say(`loadFromFile(${file.name}), ${file.size.toLocaleString()} bytes.`);
  return stage.dispose;
};

export default mount;
