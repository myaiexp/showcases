// g2 example: Scroll through bars that do not fit
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Scroll through bars that do not fit',
  summary:
    'Every US state population as a bar, more than fit. scrollbar x with a ratio shows that share of the states at a time; cards scroll with scrollbarX:filter.',
  section: 'Interaction',
  tags: ['scrollbar', 'ratio', 'scrollbarFilter', 'scrollbarX:filter'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/interaction/scrollbarFilter.en.md',
    'repo/site/docs/manual/component/scrollbar.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
