// A Loader for a Made-Up Format: nv.useLoader maps a tiny text voxel format to NIfTI bytes
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { DT, niftiBytes, once } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

// The format: "size N" and then lines of "sphere cx cy cz radius value" in voxels.
const FILES = {
  'snowman.vtxt': 'size 48\nsphere 24 14 24 12 90\nsphere 24 31 24 8 160\nsphere 24 42 24 5 230\n',
  'rings.vtxt': 'size 48\nsphere 24 24 24 20 60\nsphere 24 24 24 14 0\nsphere 24 24 24 9 140\nsphere 24 24 24 4 0\n',
  'cluster.vtxt': 'size 48\nsphere 14 14 14 9 100\nsphere 33 16 20 10 170\nsphere 22 34 30 12 240\nsphere 36 36 12 6 120\n',
};

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each file is a few lines of text; the loader rasterises it into a volume.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: SLICE_TYPE.MULTIPLANAR, multiplanarForceRender: true }));
  await nv.attachToCanvas(stage.canvas);

  // The loader gets the file's bytes and returns the bytes of a NIfTI file.
  nv.useLoader(
    async (data) => {
      const text = typeof data === 'string' ? data : new TextDecoder().decode(data);
      const lines = text.trim().split('\n');
      const n = Number(lines[0]!.split(' ')[1]);
      const img = new Uint8Array(n * n * n);
      for (const line of lines.slice(1)) {
        const [kind, ...nums] = line.split(' ');
        if (kind !== 'sphere') continue;
        const [cx, cy, cz, r, value] = nums.map(Number) as [number, number, number, number, number];
        for (let z = 0; z < n; z++)
          for (let y = 0; y < n; y++)
            for (let x = 0; x < n; x++)
              if ((x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2 <= r ** 2) img[x + n * (y + n * z)] = value;
      }
      const affine = [2, 0, 0, -48, 0, 2, 0, -48, 0, 0, 2, -48, 0, 0, 0, 1];
      return niftiBytes([n, n, n], [2, 2, 2], affine, DT.UINT8, img).buffer;
    },
    'vtxt', // the extension to handle
    'nii', // what the loader's output is
  );

  const names = Object.keys(FILES) as (keyof typeof FILES)[];
  const files = await Promise.all(names.map((name) => once(name, () => FILES[name])));
  const show = async (i: number): Promise<void> => {
    await nv.loadVolumes([{ ...files[i]!, colormap: 'viridis' }]);
    stage.say(`${names[i]} loaded through the custom loader.`);
  };
  stage.select('File', { options: names.map((n, i) => ({ value: i, label: n })), onChange: (i) => void show(i) });
  await show(0);

  if (stage.preview) {
    nv.setSliceType(SLICE_TYPE.RENDER);
    nv.setRenderAzimuthElevation(40, 20);
    stage.spin(nv);
    stage.every(3000, (i) => void show(i % names.length));
  }
  return stage.dispose;
};

export default mount;
