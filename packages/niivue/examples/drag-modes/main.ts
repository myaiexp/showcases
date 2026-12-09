// Drag Modes: setMouseEventConfig chooses what each mouse button's drag does
import { DRAG_MODE, Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Pick what dragging with the left button does, then drag in the viewer.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: stage.preview ? SLICE_TYPE.AXIAL : SLICE_TYPE.MULTIPLANAR }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ url: MNI152 }]);

  const modes: [string, DRAG_MODE][] = [
    ['Move crosshair', DRAG_MODE.crosshair],
    ['Adjust contrast (drag a box)', DRAG_MODE.contrast],
    ['Windowing (brightness / contrast)', DRAG_MODE.windowing],
    ['Pan and zoom', DRAG_MODE.pan],
    ['Measure distance', DRAG_MODE.measurement],
    ['Measure angle', DRAG_MODE.angle],
    ['Zoom into 3D (slicer3D)', DRAG_MODE.slicer3D],
    ['Select a region (roiSelection)', DRAG_MODE.roiSelection],
  ];
  const use = (mode: DRAG_MODE): void =>
    nv.setMouseEventConfig({ leftButton: { primary: mode }, rightButton: DRAG_MODE.contrast, centerButton: DRAG_MODE.pan });
  stage.select('Left drag', { options: modes.map(([label, value]) => ({ label, value })), onChange: use });
  use(DRAG_MODE.crosshair);

  if (stage.preview) {
    // A card cannot be dragged: it zooms and pans, which is what the pan mode would do.
    stage.every(100, (i) => nv.setPan2Dxyzmm([Math.sin(i / 10) * 20, Math.cos(i / 13) * 20, 0, 1.4 + 0.5 * Math.sin(i / 14)]));
  }

  stage.say('The left button is mapped to the chosen mode; the right button adjusts contrast and the middle one pans.');
  return stage.dispose;
};

export default mount;
