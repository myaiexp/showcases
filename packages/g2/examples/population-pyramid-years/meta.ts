// g2 example: A population pyramid through 150 years
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A population pyramid through 150 years',
  summary:
    'The US population by age and sex for each census from 1850 to 2000. A timingKeyframe holds one pyramid per year, and each bar keeps its key, so it grows and shrinks between decades instead of being redrawn.',
  section: 'Highlights',
  tags: ['timingKeyframe', 'key', 'transpose', 'interval', 'title'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/composition/timingKeyframe.en.md',
    'repo/site/docs/manual/core/animate/morphing.en.md',
    'repo/site/docs/manual/core/coordinate/transpose.en.md',
    'repo/site/docs/manual/component/title.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
