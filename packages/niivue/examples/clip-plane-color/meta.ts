// niivue example: Clip Plane Color
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Clip Plane Color',
  summary:
    'setClipPlaneColor sets the colour of the cut face as RGBA. A positive alpha paints the background plane; a negative alpha shades the volume itself.',
  section: 'Clip Planes',
  tags: ['setClipPlaneColor', 'clipPlaneColor'],
  docs: ['repo/packages/docs/docs/clip.mdx', 'repo/packages/niivue/src/niivue/index.ts'],
  provenance: 'pure',
  added: '2026-12-09',
});
