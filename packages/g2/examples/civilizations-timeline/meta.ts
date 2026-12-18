// g2 example: Five thousand years of civilizations
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Five thousand years of civilizations',
  summary:
    'Every civilization from the world-history dataset as a bar from its start year to its end year, coloured by region and sorted by start. y and y1 give the span; a transpose puts the years across.',
  section: 'Highlights',
  tags: ['interval', 'y1', 'transpose', 'sortX', 'text', 'growInX'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/mark/interval.en.md',
    'repo/site/docs/manual/core/coordinate/transpose.en.md',
    'repo/site/docs/manual/core/transform/sortX.en.md',
    'repo/site/docs/manual/core/mark/text.en.md',
    'repo/site/docs/manual/core/encode.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
