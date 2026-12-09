// CT Bone Render: a CT colormap in the volume render isolates bone
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { ctHead } from '../../shared/phantoms.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag to rotate; pick another CT colormap to change what the render keeps.' });
  const nv = stage.own(new Niivue({ ...stage.options }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ ...(await ctHead()), colormap: 'ct_bones' }]);
  nv.setSliceType(SLICE_TYPE.RENDER);
  nv.setRenderAzimuthElevation(30, 15);
  void nv.setVolumeRenderIllumination(0.5);

  const maps = ['ct_bones', 'ct_skull', 'ct_surface', 'ct_brain'];
  const apply = (name: string): void => {
    nv.setColormap(nv.volumes[0]!.id, name);
    stage.say(`setColormap(id, '${name}')`);
  };
  stage.select('CT colormap', { options: maps.map((m) => ({ value: m, label: m })), value: 'ct_bones', onChange: apply });
  stage.spin(nv);
  stage.every(2500, (i) => {
    if (stage.preview) apply(maps[i % maps.length]!);
  });

  return stage.dispose;
};

export default mount;
