// number-flow example: Slot Machine
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Slot Machine',
  summary:
    'Three one-digit reels with trend 1 and longer spinTiming on each, plus a small plugin whose getDelta adds whole turns, so even 7 → 7 spins; the last reel’s animationsfinish event reads every flow’s value to call the result.',
  section: 'Highlights',
  tags: ['plugins', 'getDelta', 'Plugin', 'spinTiming', 'trend', 'animationsfinish', 'computedAnimated', 'value', '--number-flow-mask-height'],
  docs: [
    'repo/site/src/pages/[...framework]/index.mdx',
    'repo/packages/number-flow/src/plugins/index.ts',
    'repo/packages/number-flow/src/lite.ts',
    'repo/packages/number-flow/src/index.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
