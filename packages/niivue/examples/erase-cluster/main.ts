// Erase a Whole Cluster: setPenValue(-0) makes a click delete the connected drawing region under it
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click a drawn blob: the whole blob disappears. Reset brings them back.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: stage.preview ? SLICE_TYPE.AXIAL : SLICE_TYPE.MULTIPLANAR }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ url: MNI152 }]);
  nv.setDrawingEnabled(true);

  const [cx, cy, cz] = Array.from(nv.frac2vox(nv.scene.crosshairPos), Math.round) as [number, number, number];
  const blobs = [[-55, 30], [10, 55], [55, -10], [-20, -50]];
  const draw = (): void => {
    nv.drawBitmap?.fill(0);
    blobs.forEach(([dx, dy], i) => nv.drawEllipseMask([cx + dx! - 18, cy + dy! - 18, cz - 8], [cx + dx! + 18, cy + dy! + 18, cz + 8], 1 + i));
    nv.drawAddUndoBitmap();
    nv.refreshDrawing();
  };
  draw();

  // -0 is not the same pen value as 0: 0 erases under the pen, -0 erases the connected cluster.
  nv.setPenValue(-0);
  stage.button('Reset', { onClick: draw });

  if (stage.preview) {
    // The same call the click makes: seed voxel, new colour 0, as a grow/erase-cluster tool.
    stage.every(900, (i) => {
      const n = i % 6;
      if (n === 5) return draw();
      if (n > 3) return;
      const [dx, dy] = blobs[n]!;
      nv.drawFloodFill([cx + dx!, cy + dy!, cz], 0, 0, NaN, NaN, 6, Number.POSITIVE_INFINITY, false, nv.drawBitmap, true);
      nv.refreshDrawing();
    });
  }

  stage.say('Pen value -0 is the cluster eraser: one click removes a whole connected region.');
  return stage.dispose;
};

export default mount;
