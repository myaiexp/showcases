// Pan and Zoom Slices: setPan2Dxyzmm sets the 2D pan and zoom from code
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Use the sliders, or scroll over a slice to zoom.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: stage.preview ? SLICE_TYPE.CORONAL : SLICE_TYPE.MULTIPLANAR }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ url: MNI152 }]);

  // x, y, z shift the view in millimetres; the fourth number is the zoom factor (1 = fit).
  const state = { x: 0, y: 0, zoom: 1 };
  const apply = (): void => nv.setPan2Dxyzmm([state.x, state.y, 0, state.zoom]);
  stage.slider('Zoom', { min: 1, max: 5, step: 0.1, value: 1, onInput: (v) => ((state.zoom = v), apply()) });
  stage.slider('Pan x (mm)', { min: -60, max: 60, step: 1, value: 0, onInput: (v) => ((state.x = v), apply()) });
  stage.slider('Pan y (mm)', { min: -60, max: 60, step: 1, value: 0, onInput: (v) => ((state.y = v), apply()) });

  if (stage.preview) {
    stage.every(100, (i) => nv.setPan2Dxyzmm([Math.sin(i / 11) * 30, Math.cos(i / 15) * 30, 0, 2.2 + 1.2 * Math.sin(i / 17)]));
  }

  stage.say('Zoom and pan set from code apply to all slice views at once.');
  return stage.dispose;
};

export default mount;
