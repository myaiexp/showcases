// number-flow example: Odometer
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Odometer',
  summary:
    'A dashboard odometer and trip meter: the continuous plugin with trend 1 rolls each digit through every number in between, minimumIntegerDigits pads to six places, and ::part(digit) and ::part(fraction-digit) turn every digit into its own drum.',
  section: 'Highlights',
  tags: ['plugins', 'continuous', 'trend', 'spinTiming', 'minimumIntegerDigits', '::part(digit)', '::part(fraction-digit)', '--number-flow-mask-height'],
  docs: [
    'repo/site/src/pages/[...framework]/index.mdx',
    'repo/packages/number-flow/src/plugins/continuous.ts',
    'repo/packages/number-flow/src/ssr.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
