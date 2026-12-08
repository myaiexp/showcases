// number-flow example: Value Readback
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Value Readback',
  summary:
    "Reads flow.value (exposed since 0.5.5) and flow.computedTrend back from the element after every update() and prints them under the number.",
  section: 'Basic usage',
  tags: ['value', 'computedTrend', 'update'],
  docs: [
    'repo/site/src/pages/[...framework]/index.mdx',
    'repo/packages/number-flow/src/index.ts',
    'repo/packages/number-flow/src/lite.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
