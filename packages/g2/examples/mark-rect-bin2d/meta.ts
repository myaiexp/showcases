// g2 example: Rect mark with binning
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Rect mark with binning',
  summary:
    'The rect mark over a bin transform: penguin flipper length and body mass are cut into a 20 by 20 grid and each rect is coloured by how many birds fall in it.',
  section: 'Mark',
  tags: ['rect', 'bin', 'transform', 'encode.color', 'count'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/mark/rect.en.md',
    'repo/site/docs/manual/core/transform/bin.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
