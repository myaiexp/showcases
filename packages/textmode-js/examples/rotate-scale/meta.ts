// textmode-js example: Rotate and scale
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Rotate and scale',
  summary:
    'A spinning block stretched by scale(x, y), beside an unscaled reference square. Sliders set the two scale factors; rotateZ() takes degrees.',
  section: 'Transforms',
  tags: ['rotateZ', 'scale', 'push/pop'],
  docs: ['repo/docs/transforms.md', 'repo/api/textmode.js/classes/Textmodifier/methods/rotateZ.md', 'repo/api/textmode.js/classes/Textmodifier/methods/scale.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
