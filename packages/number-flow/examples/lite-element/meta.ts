// number-flow example: Lite Element
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Lite Element',
  summary:
    'number-flow/lite exports the bare NumberFlowLite class without the update() and format logic. The example defines its own nf-lite-counter element from it and feeds it data from formatToData(value, new Intl.NumberFormat(...)); the framework wrappers use this same route.',
  section: 'Utilities',
  tags: ['number-flow/lite', 'NumberFlowLite', 'define', 'formatToData', 'data', 'Intl.NumberFormat'],
  docs: [
    'repo/packages/number-flow/src/lite.ts',
    'repo/packages/number-flow/src/formatter.ts',
    'repo/packages/number-flow/src/index.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
