// ag-charts example: Image Fill Fit
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Image Fill Fit',
  summary:
    'A bar filled with an image painted into a data URL by a canvas in the example. The select changes fit between contain, cover, stretch and none.',
  section: 'Data Elements',
  tags: ['fill.type', 'url', 'fit', 'backgroundFill'],
  docs: [
    `${D}/fills/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
