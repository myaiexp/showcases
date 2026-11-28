// g2 example: Index every series to the hovered date
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Index every series to the hovered date',
  summary:
    'Five stock indices on a log scale. As the pointer moves, chartIndex divides each line by its value at the pointer date, so every series reads as a change from that day.',
  section: 'Interaction',
  tags: ['chartIndex', 'ruleStroke', 'labelFormatter', 'label.selector'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/interaction/chartIndex.en.md',
    'repo/site/docs/manual/component/label.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
