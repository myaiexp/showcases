// niivue example: Gamma
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Gamma',
  summary:
    'setGamma bends the intensity curve of the whole scene: above 1 brightens, below 1 darkens. It is page-wide state, so the example puts it back to 1 when it ends.',
  section: 'Colormaps',
  tags: ['setGamma', 'gamma'],
  docs: ['repo/packages/docs/docs/colormaps.mdx', 'repo/packages/niivue/src/niivue/index.ts'],
  provenance: 'pure',
  added: '2026-12-09',
});
