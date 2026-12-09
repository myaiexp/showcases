// Keyboard Hot Keys: viewModeHotKey, clipPlaneHotKey and cycleClipPlaneHotKey name the keys NiiVue listens for
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click the viewer to focus it, then press X to cycle the view and Z for a clip plane.' });
  // KeyboardEvent.code names: here V and C are replaced with X and Z.
  const nv = stage.own(new Niivue({ ...stage.options, viewModeHotKey: 'KeyX', clipPlaneHotKey: 'KeyZ', cycleClipPlaneHotKey: 'KeyP' }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ url: MNI152 }]);

  if (stage.preview) {
    // What the view-mode key does, from code: step through the layouts.
    const layouts = [SLICE_TYPE.AXIAL, SLICE_TYPE.CORONAL, SLICE_TYPE.SAGITTAL, SLICE_TYPE.MULTIPLANAR];
    stage.every(1500, (i) => nv.setSliceType(layouts[i % layouts.length]!));
  }

  stage.say('X steps through axial, coronal, sagittal and multiplanar views; Z toggles the clip plane.');
  return stage.dispose;
};

export default mount;
