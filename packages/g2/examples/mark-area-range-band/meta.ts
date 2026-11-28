// g2 example: Area range band
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Area range band',
  summary:
    'An area given y and y1 channels fills the band between a daily low and high temperature; a line on the mean sits inside it in the same view.',
  section: 'Mark',
  tags: ['area', 'encode.y1', 'line', 'view'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/mark/area.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
