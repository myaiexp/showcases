// hyperframes example: CSS keyframes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'CSS keyframes',
  summary:
    'A composition with no script at all: orbs spin, pulse and breathe from plain @keyframes, and a headline rises with animation-delay and fill-mode both. The CSS adapter finds every CSS animation, pauses it and seeks it from the clip\'s start, so the page scrubs like any timeline.',
  section: 'Frame adapters',
  tags: ['@keyframes', 'animation-delay', 'animation-fill-mode', 'data-no-timeline', 'CSS adapter'],
  docs: [
    'repo/packages/core/src/runtime/adapters/css.ts',
    'repo/packages/core/src/runtime/adapters/_holdAnimationAt.ts',
    'repo/docs/reference/html-schema.mdx',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
