// textmode-js example: Layer offset and rotation
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Layer offset and rotation',
  summary:
    'A layer holding a filled panel is shifted with offset() and turned with rotateZ() over a patterned base layer. The panel\'s own drawing code never changes; only its placement does, and sliders drive both.',
  section: 'Layers and Compositing',
  tags: ['layers.add', 'offset', 'rotateZ'],
  docs: ['repo/docs/layers-and-compositing.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
