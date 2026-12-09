// Copy a Scene With a Document: json() on one viewer, loadDocument on another
import { NVDocument, Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { statMap } from '../../shared/volumes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Change the left scene, then copy it to the right viewer.' });
  const [canvasA, canvasB] = stage.canvases(2);
  const a = stage.own(new Niivue({ ...stage.options, sliceType: SLICE_TYPE.RENDER }));
  const b = stage.own(new Niivue({ ...stage.options }));
  await a.attachToCanvas(canvasA!);
  await b.attachToCanvas(canvasB!);
  // A 2 mm MNI152 under the t-map keeps the document a few megabytes.
  await a.loadVolumes([{ ...(await mniLowRes()) }, { ...(await statMap()), colormap: 'warm', cal_min: 2, cal_max: 7 }]);
  a.setRenderAzimuthElevation(40, 20);

  // Export the left scene as data, rebuild a document from it, and load that into the right viewer.
  const copy = async (): Promise<void> => {
    const doc = await NVDocument.loadFromJSON(a.json());
    await b.loadDocument(doc);
    stage.say('The right viewer now shows a copy of the left scene.');
  };
  const maps = ['warm', 'viridis', 'hot', 'plasma'];
  stage.select('Left colormap', { options: maps.map((c) => ({ value: c, label: c })), onChange: (c) => a.setColormap(a.volumes[1]!.id, c) });
  stage.button('Copy to right', { onClick: () => void copy() });

  if (stage.preview) {
    stage.spin(a);
    stage.after(600, () => void copy());
    stage.every(3000, (i) => {
      a.setColormap(a.volumes[1]!.id, maps[(i + 1) % maps.length]!);
      void copy();
    });
  }

  stage.say('Press Copy: the right viewer is rebuilt from the left one’s document.');
  return stage.dispose;
};

export default mount;
