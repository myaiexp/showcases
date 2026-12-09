// Drawing Colormap: setDrawColormap gives pen values their own colours and labels
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Pick a label, then drag on a slice. The crosshair readout names the label under it.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: stage.preview ? SLICE_TYPE.AXIAL : SLICE_TYPE.MULTIPLANAR }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ url: MNI152 }]);

  // One entry per pen value: red, green, blue and amber channels plus a name for each.
  const labels = ['', 'Lesion', 'Edema', 'Cyst', 'Scar'];
  const colormap = {
    R: [0, 255, 0, 0, 255],
    G: [0, 0, 200, 120, 190],
    B: [0, 0, 60, 255, 0],
    labels,
  };
  // The typings ask for a colormap name, the implementation also takes a colormap object like this one.
  nv.setDrawColormap(colormap as unknown as string);
  nv.setDrawingEnabled(true);
  nv.setPenValue(1);

  stage.select('Label', {
    options: labels.slice(1).map((label, i) => ({ value: i + 1, label })),
    onChange: (v) => nv.setPenValue(v),
  });

  // One blob per label so that every colour shows (also in cards).
  const [cx, cy, cz] = Array.from(nv.frac2vox(nv.scene.crosshairPos), Math.round) as [number, number, number];
  [
    [-45, 25],
    [20, 40],
    [-30, -45],
    [30, -35],
  ].forEach(([dx, dy], i) => nv.drawEllipseMask([cx + dx! - 16, cy + dy! - 16, cz - 3], [cx + dx! + 16, cy + dy! + 16, cz + 3], i + 1));
  nv.refreshDrawing();

  stage.say('setDrawColormap({ R, G, B, labels }) renames and recolours pen values 1 to 4.');
  return stage.dispose;
};

export default mount;
