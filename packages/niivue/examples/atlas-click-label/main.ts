// Name the Region Under the Crosshair: locationChange reports the atlas value, the label list names it
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';
import { LOBES, LOBE_COLORMAP, lobeAtlas } from '../../shared/volumes.ts';

// locationChange carries more than its typings say: the status line and one entry per volume.
type Location = { string: string; values: { value: number }[] };

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click anywhere in the brain.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: stage.preview ? SLICE_TYPE.AXIAL : SLICE_TYPE.MULTIPLANAR }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ url: MNI152 }, { ...(await lobeAtlas()), opacity: 0.5 }]);
  nv.volumes[1]!.setColormapLabel(LOBE_COLORMAP);
  nv.updateGLVolume();

  // detail.values has one entry per volume; the atlas is the second, and its value is the region number.
  nv.addEventListener(
    'locationChange',
    (e) => {
      const region = Math.round((e.detail as Location).values[1]?.value ?? 0);
      stage.say(region > 0 ? `Region ${region}: ${LOBES[region]}` : 'Outside the atlas');
    },
    { signal: stage.signal },
  );

  if (stage.preview) {
    // The crosshair visits one point in each lobe.
    const spots: [number, number, number][] = [[-30, 40, 20], [-30, -40, 50], [-55, -20, -10], [-20, -90, 10], [20, -90, 10], [55, -20, -10]];
    stage.every(900, (i) => {
      nv.scene.crosshairPos = nv.mm2frac(spots[i % spots.length]!);
      nv.drawScene();
    });
  }

  stage.say('Click a slice: the region name is looked up from the atlas value at the crosshair.');
  return stage.dispose;
};

export default mount;
