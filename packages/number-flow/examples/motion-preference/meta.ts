// number-flow example: Motion Preference
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Motion Preference',
  summary:
    "Two flows with respectMotionPreference true and false get the same updates; the readout prints prefersReducedMotion.matches, canAnimate and each flow's computedAnimated, so you see which one obeys the OS setting.",
  section: 'Animated',
  tags: ['respectMotionPreference', 'prefersReducedMotion', 'canAnimate', 'computedAnimated', 'update'],
  docs: [
    'repo/site/src/pages/[...framework]/index.mdx',
    'repo/packages/number-flow/src/lite.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
