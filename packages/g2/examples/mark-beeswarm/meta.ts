// g2 example: Beeswarm
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Beeswarm',
  summary:
    'The beeswarm mark nudges overlapping points sideways so each of 200 seeded values per group stays visible; encode.size fixes the dot size.',
  section: 'Mark',
  tags: ['beeswarm', 'encode.size', 'scale.y.domainMin'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/mark/beeswarm.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
