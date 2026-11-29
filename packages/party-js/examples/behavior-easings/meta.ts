// party-js example: Easings side by side
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Easings side by side',
  summary:
    'Five circles grow with scale(1.6, 1.6, ease) and shrink back along the same curve: linear(), sineIn(), sineOut(), sineInOut() and a custom t ** 3 easing.',
  section: 'Behaviors',
  tags: ['scale', 'Easing', 'linear', 'sineIn', 'sineOut', 'sineInOut'],
  docs: [
    'repo/docs/src/content/docs/concepts/behaviors.mdx',
    'repo/src/behavior/easing.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
