// party-js example: Emoji reactions
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Emoji reactions',
  summary:
    'A row of reaction buttons, each launching its own emoji as a text shape from the button’s measured area. Orientation and spin stay around the z axis so no emoji flips to its back; emoji keep their own colours and only fade.',
  section: 'Highlights',
  tags: ['text shape', 'emoji', 'measureTarget', 'emitFrom', 'randomOrientation axis', 'gravity', 'drag', 'scale', 'fade'],
  docs: [
    'repo/docs/src/content/docs/concepts/shapes.mdx',
    'repo/docs/src/content/docs/guides/custom-effects.mdx',
    'repo/src/shapes/text.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
