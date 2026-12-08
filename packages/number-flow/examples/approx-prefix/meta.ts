// number-flow example: Approximate Prefix
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Approximate Prefix',
  summary:
    "Rotates numberPrefix through '~', '≈' and an empty string while the value also changes: the prefix fades in or out and the digits slide sideways to make room.",
  section: 'Prefix and suffix',
  tags: ['numberPrefix', 'update', 'format'],
  docs: [
    'repo/site/src/pages/[...framework]/index.mdx',
    'repo/packages/number-flow/src/index.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
