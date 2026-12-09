// niivue example: Atlas Opacity
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Atlas Opacity',
  summary:
    'setOpacity fades an atlas layer over the scan so you can see region borders and the anatomy underneath. The layer index is its position in the volume list.',
  section: 'Atlases',
  tags: ['setOpacity', 'setColormapLabel', 'volumes'],
  docs: [
    'repo/packages/docs/docs/atlas.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
