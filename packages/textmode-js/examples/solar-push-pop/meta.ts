// textmode-js example: Nested push and pop
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Nested push and pop',
  summary:
    'A sun, a planet and a moon, each moving inside its parent\'s frame. push() saves the transform and drawing state, pop() restores it, and a marker drawn afterwards shows the state came back.',
  section: 'Transforms',
  tags: ['push', 'pop', 'translate', 'rotateZ', 'ellipse'],
  docs: ['repo/docs/transforms.md', 'repo/api/textmode.js/classes/Textmodifier/methods/push.md', 'repo/api/textmode.js/classes/Textmodifier/methods/pop.md', 'repo/api/textmode.js/classes/Textmodifier/methods/translate.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
