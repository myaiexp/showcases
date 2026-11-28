// g2 example: One line chart per measure with repeatMatrix
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'One line chart per measure with repeatMatrix',
  summary:
    'Monthly mean high, rain and wind for Seattle and New York. repeatMatrix repeats one grouped line mark for each y field, stacking three charts that share the month axis.',
  section: 'Composition',
  tags: ['repeatMatrix', 'encode.y', 'groupX', 'mean'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/composition/repeatMatrix.en.md',
    'repo/site/docs/manual/core/transform/groupX.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
