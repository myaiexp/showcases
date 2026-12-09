// Drawing Opacity: setDrawOpacity fades the whole drawing layer, drawRimOpacity keeps region edges drawn
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag the sliders; the drawing is three ellipsoids made with drawEllipseMask.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: SLICE_TYPE.AXIAL }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ url: MNI152 }]);

  // Three ellipsoids (opposite corners of their bounding boxes, in voxels) around the crosshair.
  nv.setDrawingEnabled(true);
  const [cx, cy, cz] = Array.from(nv.frac2vox(nv.scene.crosshairPos), Math.round) as [number, number, number];
  nv.drawEllipseMask([cx - 60, cy - 20, cz - 12], [cx - 15, cy + 50, cz + 12], 1);
  nv.drawEllipseMask([cx + 15, cy - 20, cz - 12], [cx + 60, cy + 50, cz + 12], 2);
  nv.drawEllipseMask([cx - 30, cy - 70, cz - 12], [cx + 30, cy - 35, cz + 12], 3);
  nv.refreshDrawing();

  stage.slider('Draw opacity', { min: 0, max: 1, step: 0.05, value: 0.8, onInput: (v) => nv.setDrawOpacity(v) });
  stage.slider('Rim opacity', {
    min: 0,
    max: 1,
    step: 0.05,
    value: 0.8,
    onInput: (v) => {
      nv.drawRimOpacity = v;
      nv.drawScene();
    },
  });

  // Cards fade the layer in and out by themselves.
  if (stage.preview) stage.every(100, (i) => nv.setDrawOpacity(0.5 + 0.5 * Math.sin(i / 6)));

  stage.say('setDrawOpacity(0 to 1) fades the drawing layer; the same scan sits under it the whole time.');
  return stage.dispose;
};

export default mount;
