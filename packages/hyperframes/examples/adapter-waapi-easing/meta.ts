// hyperframes example: Web Animations easing race
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Web Animations easing race',
  summary:
    'Five balls race on element.animate() with linear, ease-in, ease-out, ease-in-out and an overshooting cubic-bezier, then squash at the finish with a second animation on the same element. The WAAPI adapter hooks animate(), pauses what it creates and seeks it, so the race can be scrubbed or looped.',
  section: 'Frame adapters',
  tags: ['Element.animate', 'WAAPI adapter', 'easing', 'fill: both', 'cubic-bezier', 'data-no-timeline'],
  docs: [
    'repo/packages/core/src/runtime/adapters/waapi.ts',
    'repo/packages/core/src/runtime/adapters/_holdAnimationAt.ts',
    'repo/docs/concepts/frame-adapters.mdx',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
