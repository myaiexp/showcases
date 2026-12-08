// number-flow example: Line Height Spacing
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Line Height Spacing',
  summary:
    'The line-height of the element sets how far apart the digit faces are during a spin. The left flow uses the docs\' 0.85; the right one is set by a slider (1.4 in a card), so you can see the gap between passing digits widen.',
  section: 'Styling',
  tags: ['line-height', 'spin', 'digits', 'update'],
  docs: ['repo/site/src/pages/[...framework]/index.mdx', 'repo/packages/number-flow/src/styles.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
