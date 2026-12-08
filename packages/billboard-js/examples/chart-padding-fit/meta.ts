// billboard-js example: Fit Padding
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Fit Padding',
  summary:
    'padding.mode \'fit\' trims the default margins so the plot fills the container, and the other padding values then count from that fitted size.',
  section: 'Chart Options',
  tags: ['padding.mode', 'padding', 'axis.y.tick.inner'],
  docs: [
    'repo/src/config/Options/common/main.ts',
    'repo/Understanding-padding.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
