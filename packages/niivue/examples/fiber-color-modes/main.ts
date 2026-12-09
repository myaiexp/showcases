// Fiber Colour Modes: fiberColor is 'Global', 'Local' or 'Fixed'
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { tracts } from '../../shared/meshes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Switch the colour mode.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: SLICE_TYPE.RENDER }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadMeshes([{ ...(await tracts()), rgba255: [255, 170, 40, 255] }]);
  nv.setRenderAzimuthElevation(30, 25);

  const modes = ['Global', 'Local', 'Fixed'];
  const use = (mode: string): void => {
    nv.setMeshProperty(0, 'fiberColor', mode);
    stage.say(
      mode === 'Global'
        ? 'Global: each streamline takes one colour from its overall direction.'
        : mode === 'Local'
          ? 'Local: colour follows the direction of the line at every point.'
          : 'Fixed: every streamline uses the mesh colour (here amber).',
    );
  };
  stage.select('Mode', { options: modes.map((m) => ({ value: m, label: m })), onChange: use });
  use('Global');

  if (stage.preview) {
    stage.spin(nv, 20);
    stage.every(1800, (i) => use(modes[i % 3]!));
  }
  return stage.dispose;
};

export default mount;
