// g2 example: Highlight a whole series by colour
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Highlight a whole series by colour',
  summary:
    'Age groups stacked per state. Hovering any segment highlights every segment of the same colour, and link draws bands joining them from state to state.',
  section: 'Interaction',
  tags: ['elementHighlightByColor', 'link', 'background', 'stackY'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/interaction/elementHighlightByColor.en.md',
    'repo/site/docs/manual/core/transform/stackY.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
