// niivue example: Font Size and Scaling
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Font Size and Scaling',
  summary:
    'Text size starts from fontMinPx and grows with the canvas by a power law set by fontSizeScaling. Change them on nv.opts and call resizeListener to apply (the older textHeight option is deprecated).',
  section: 'Fonts & Text',
  tags: ['fontMinPx', 'fontSizeScaling', 'resizeListener', 'isColorbar'],
  docs: ['repo/packages/docs/docs/fonts.mdx', 'repo/packages/niivue/src/niivue/index.ts'],
  provenance: 'pure',
  added: '2026-12-09',
});
