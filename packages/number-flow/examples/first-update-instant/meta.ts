// number-flow example: First Update Is Instant
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'First Update Is Instant',
  summary:
    "Makes a new number-flow, then calls update() on it: the first call builds the shadow DOM and sets the value without animating, later calls roll. The readout shows flow.created flipping from false to true.",
  section: 'Basic usage',
  tags: ['update', 'created'],
  docs: [
    'repo/site/src/pages/[...framework]/index.mdx',
    'repo/packages/number-flow/src/lite.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
