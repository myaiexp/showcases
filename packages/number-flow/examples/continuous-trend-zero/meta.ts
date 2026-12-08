// number-flow example: Continuous With Trend 0
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Continuous With Trend 0',
  summary:
    'Both flows have plugins = [continuous] and get the same rising values. At trend 1 the plugin loops the lower digits; at trend 0 continuous returns early, so each digit just moves up or down on its own, as the docs say.',
  section: 'Plugins',
  tags: ['plugins', 'continuous', 'trend', 'update'],
  docs: [
    'repo/site/src/pages/[...framework]/index.mdx',
    'repo/packages/number-flow/src/plugins/continuous.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
