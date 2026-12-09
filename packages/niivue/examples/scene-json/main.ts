// The Scene as JSON: nv.json() exports the viewer's options, scene and loaded images as an object
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { statMap } from '../../shared/volumes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Change the layout or colormap, then press Export.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: SLICE_TYPE.MULTIPLANAR, multiplanarForceRender: true }));
  await nv.attachToCanvas(stage.canvas);
  // A 2 mm MNI152 under the t-map keeps the document a few megabytes.
  await nv.loadVolumes([{ ...(await mniLowRes()) }, { ...(await statMap()), colormap: 'warm', cal_min: 2, cal_max: 7 }]);

  stage.select('Colormap', { options: ['warm', 'viridis', 'gray', 'hot'].map((c) => ({ value: c, label: c })), onChange: (c) => nv.setColormap(nv.volumes[1]!.id, c) });
  stage.select('View', {
    options: [SLICE_TYPE.MULTIPLANAR, SLICE_TYPE.AXIAL, SLICE_TYPE.RENDER].map((v) => ({ value: v, label: SLICE_TYPE[v]! })),
    onChange: (v) => nv.setSliceType(v),
  });
  stage.button('Export json()', {
    onClick: () => {
      // The scene as data. Images are embedded unless the document is saved without them.
      const doc = nv.json();
      const keys = Object.keys(doc);
      stage.say(`json() gave ${keys.length} fields (${keys.slice(0, 6).join(', ')} ...), ${(JSON.stringify(doc).length / 1e6).toFixed(1)} MB as text.`);
    },
  });

  if (stage.preview) {
    const maps = ['warm', 'viridis', 'hot', 'gray'];
    stage.every(1500, (i) => nv.setColormap(nv.volumes[1]!.id, maps[i % maps.length]!));
  }
  stage.say('The whole scene is data: press the button to export it.');
  return stage.dispose;
};

export default mount;
