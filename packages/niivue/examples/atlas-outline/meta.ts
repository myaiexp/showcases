// niivue example: Atlas Outlines
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Atlas Outlines',
  summary:
    'setAtlasOutline draws only the borders between regions (a value from 0 to 1 is the outline opacity), which keeps the anatomy readable under a dense atlas.',
  section: 'Atlases',
  tags: ['setAtlasOutline', 'atlasOutline', 'setColormapLabel'],
  docs: [
    'repo/packages/docs/docs/atlas.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/docs/docs/options.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
