// Labels in the 3D View: addLabel adds legend labels with leader lines, or corner text
import { LabelAnchorPoint, LabelLineTerminator, LabelTextAlignment, Niivue, NVLabel3DStyle, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { cortex } from '../../shared/meshes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag to rotate: the labels stay attached to their points.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: SLICE_TYPE.RENDER }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadMeshes([
    { ...(await cortex('lh')), rgba255: [225, 200, 190, 255] },
    { ...(await cortex('rh')), rgba255: [225, 200, 190, 255] },
  ]);
  nv.setRenderAzimuthElevation(0, 70);

  // Without an anchor a label joins the legend panel at the right and draws a leader line to its 3D points.
  // Style: text colour, size, alignment, line width and colour, line end, bullet size and colour, background.
  const legend = new NVLabel3DStyle([1, 1, 1, 1], 1, LabelTextAlignment.LEFT, 2, [1, 0.8, 0.2], LabelLineTerminator.CIRCLE, 0.8, [1, 0.8, 0.2, 1]);
  nv.addLabel('Motor cortex', legend, [[-38, -22, 62]]);
  nv.addLabel('Visual cortex', legend, [[-12, -92, 8]]);
  nv.addLabel('Frontal pole', legend, [[30, 70, 10]]);
  nv.addLabel('Auditory cortex', legend, [[56, -18, 6]]);

  // With an anchor a label is plain text pinned to a corner or edge of the canvas (no leader line).
  const corner = new NVLabel3DStyle([1, 1, 1, 1], 1.2, LabelTextAlignment.LEFT, 0, [0, 0, 0], LabelLineTerminator.NONE, 0, [1, 1, 1, 1], [0, 0, 0, 0.6]);
  nv.addLabel('Top view', corner, undefined, LabelAnchorPoint.TOPLEFT);
  nv.drawScene();
  stage.spin(nv, 20);

  stage.say('Four legend labels with leader lines to points on the surface, and a corner label.');
  return stage.dispose;
};

export default mount;
