// g2 example: Select a whole stack at one x
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Select a whole stack at one x",
  summary:
    'A click on any segment of a stacked bar selects every segment at that x, outlining one state\'s whole stack and fading the others.',
  section: "Interaction",
  tags: ['elementSelectByX', 'stackY', 'state.selected'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/interaction/elementSelectByX.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
