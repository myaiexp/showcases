// g2 example: Brush a region to highlight points
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Brush a region to highlight points',
  summary:
    'Penguin culmen length against body mass. Dragging draws a mask; points inside stay coloured and the rest turn grey. The full view logs each brush:highlight selection and can reverse the brush.',
  section: 'Interaction',
  tags: ['brushHighlight', 'reverse', 'maskFill', 'brush:highlight', 'state.inactive'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/interaction/brushHighlight.en.md',
    'repo/site/docs/manual/core/state.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
