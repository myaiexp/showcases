// textmode-js example: Transform order
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Transform order',
  summary:
    'Two blocks use the same translate() and rotateZ() calls in opposite order. Translating first turns the block on the spot; rotating first moves it around the origin.',
  section: 'Transforms',
  tags: ['translate', 'rotateZ', 'push/pop'],
  docs: ['repo/docs/transforms.md', 'repo/api/textmode.js/classes/Textmodifier/methods/translate.md', 'repo/api/textmode.js/classes/Textmodifier/methods/rotateZ.md', 'repo/api/textmode.js/classes/Textmodifier/methods/push.md', 'repo/api/textmode.js/classes/Textmodifier/methods/pop.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
