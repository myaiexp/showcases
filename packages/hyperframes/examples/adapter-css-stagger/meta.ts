// hyperframes example: CSS animation-delay stagger
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'CSS animation-delay stagger',
  summary:
    'Each letter of the word gets its delay from a --i custom property inside calc(), so a CSS-only stagger hops in and bobs, while four colour bands wipe across. The CSS adapter reads the computed delays and durations, including finite iteration counts, to seek every animation.',
  section: 'Frame adapters',
  tags: ['animation-delay', 'calc()', 'custom property', 'animation-iteration-count', 'CSS adapter'],
  docs: [
    'repo/packages/core/src/runtime/adapters/css.ts',
    'repo/packages/core/src/runtime/adapters/_holdAnimationAt.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
