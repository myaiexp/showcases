// niivue example: Pan and Zoom Slices
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Pan and Zoom Slices',
  summary:
    'setPan2Dxyzmm([x, y, z, zoom]) sets the 2D pan (in millimetres) and zoom of every slice view. The mouse does the same: scroll to zoom, and drag with the pan tool.',
  section: 'Gestures',
  tags: ['setPan2Dxyzmm', 'pan', 'zoom', 'yoke3Dto2DZoom'],
  docs: [
    'repo/packages/docs/docs/gestures.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/docs/docs/options.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
