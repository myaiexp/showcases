// number-flow example: Continuous Plugin
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Continuous Plugin',
  summary:
    'Setting flow.plugins = [continuous] makes a big jump look like counting: the digits to the right of the first changed one loop once, so the number appears to pass through the numbers in between.',
  section: 'Plugins',
  tags: ['plugins', 'continuous', 'trend', 'format', 'update'],
  docs: [
    'repo/site/src/pages/[...framework]/index.mdx',
    'repo/packages/number-flow/src/plugins/continuous.ts',
    'repo/packages/number-flow/src/plugins/index.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
