// tegaki example: Loop or Finish
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Loop or Finish',
  summary:
    'loop true starts the timeline over when it ends, after an optional loopGap, while loop false stops on the finished text and calls onComplete once; two engines count their callbacks and the lower one has a restart button.',
  section: 'Time control',
  tags: ['time', 'loop', 'loopGap', 'onComplete', 'restart'],
  docs: [
    'repo/packages/website/src/content/docs/guides/rendering.mdx',
    'repo/packages/renderer/src/core/types.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
