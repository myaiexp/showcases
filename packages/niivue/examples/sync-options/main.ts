// Choose What to Sync: the broadcastTo options switch each shared setting on or off
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Switch options on, then change slice, zoom (scroll) or contrast (drag) in the left viewer.' });
  const [canvasA, canvasB] = stage.canvases(2);
  const a = stage.own(new Niivue({ ...stage.options, sliceType: SLICE_TYPE.AXIAL }));
  const b = stage.own(new Niivue({ ...stage.options, sliceType: SLICE_TYPE.AXIAL }));
  await a.attachToCanvas(canvasA!);
  await b.attachToCanvas(canvasB!);
  await a.loadVolumes([{ url: MNI152 }]);
  await b.loadVolumes([{ url: MNI152 }]);

  const opts = { '2d': true, '3d': false, zoomPan: false, cal_min: false, cal_max: false, sliceType: false };
  const apply = (): void => a.broadcastTo([b], { ...opts });
  apply();
  for (const key of Object.keys(opts) as (keyof typeof opts)[]) {
    stage.toggle(key, {
      checked: opts[key],
      onChange: (on) => {
        opts[key] = on;
        apply();
      },
    });
  }
  stage.button('Switch left to coronal', { onClick: () => a.setSliceType(SLICE_TYPE.CORONAL) });

  if (stage.preview) {
    // Slice type and crosshair are synced; the left viewer cycles its layout and moves.
    opts.sliceType = true;
    apply();
    const types = [SLICE_TYPE.AXIAL, SLICE_TYPE.CORONAL, SLICE_TYPE.SAGITTAL];
    stage.every(1000, (i) => {
      canvasA!.focus();
      a.setSliceType(types[i % 3]!);
      a.scene.crosshairPos = a.mm2frac([Math.sin(i) * 30, Math.cos(i) * 40, 20]);
      a.drawScene();
    });
  }

  stage.say('Only the ticked settings travel from the left viewer to the right one.');
  return stage.dispose;
};

export default mount;
