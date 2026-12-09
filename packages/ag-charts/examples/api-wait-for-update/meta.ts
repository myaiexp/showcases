// ag-charts example: Waiting for an Update to Render
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Waiting for an Update to Render',
  summary:
    'update() and updateDelta() return promises that resolve once the chart has rendered, and waitForUpdate() does the same after creation. This loop awaits each render before pushing the next frame of a moving wave, so updates never pile up.',
  section: 'Chart API',
  tags: ['update', 'waitForUpdate', 'Promise'],
  docs: [
    `${D}/api-create-update/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
