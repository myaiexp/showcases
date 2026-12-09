// ag-charts example: Custom Overlay Renderer
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Custom Overlay Renderer',
  summary:
    'A renderer replaces an overlay completely. noData returns an HTML string with emphasis, and loading builds a spinner element whose rotation is driven by the Web Animations API instead of CSS keyframes.',
  section: 'Layout & Styling',
  tags: ['overlays.noData.renderer', 'overlays.loading.renderer'],
  docs: [
    `${D}/overlays/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
