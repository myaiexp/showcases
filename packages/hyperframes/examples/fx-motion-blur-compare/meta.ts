// hyperframes example: Motion blur on and off
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Motion blur on and off',
  summary:
    'Two pucks run the same sprints, one in the blurred top lane and one in a lower lane that opts out with data-motion-blur off on its own subtree. The wide 480 degree shutter turns each fast move into a streak, while the opted-out puck stays a sharp copy at every position.',
  section: 'Effects',
  tags: ['data-motion-blur', 'off', 'subtree', 'data-motion-blur-shutter', 'gsap.to'],
  docs: [
    'repo/docs/guides/motion-blur.mdx',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
