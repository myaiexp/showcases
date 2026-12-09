// Custom Mouse Buttons: a plain drag windows, shift-drag measures, ctrl-drag moves the crosshair
import { DRAG_MODE, Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag: windowing. Shift-drag: measure. Ctrl-drag: crosshair. Right-drag: pan.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: stage.preview ? SLICE_TYPE.AXIAL : SLICE_TYPE.MULTIPLANAR, windowingGainFactor: 1 }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ url: MNI152 }]);

  nv.setMouseEventConfig({
    leftButton: { primary: DRAG_MODE.windowing, withShift: DRAG_MODE.measurement, withCtrl: DRAG_MODE.crosshair },
    rightButton: DRAG_MODE.pan,
    centerButton: DRAG_MODE.contrast,
  });
  stage.slider('Windowing gain', { min: 0.25, max: 4, step: 0.25, value: 1, onInput: (v) => (nv.opts.windowingGainFactor = v) });

  if (stage.preview) {
    // Cards show what windowing does to the picture: the display range slides about.
    const vol = nv.volumes[0]!;
    stage.every(100, (i) => {
      vol.cal_min = 10 + 30 * (0.5 + 0.5 * Math.sin(i / 9));
      vol.cal_max = vol.cal_min + 30 + 20 * Math.cos(i / 13);
      nv.updateGLVolume();
    });
  }

  stage.say('Windowing changes the brightness range of the scan as you drag.');
  return stage.dispose;
};

export default mount;
