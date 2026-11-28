// g2 example: Select every element of one colour
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Select every element of one colour',
  summary:
    'Five stock indices on a log scale. elementSelectByColor selects every element sharing the clicked colour, so one click picks out a whole series.',
  section: 'Interaction',
  tags: ['elementSelectByColor', 'single', 'log', 'state.unselected'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/interaction/elementSelectByColor.en.md',
    'repo/site/docs/manual/core/scale/log.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
