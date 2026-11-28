// g2 example: Word cloud placement options
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Word cloud placement options',
  summary:
    'The wordCloud mark with a switchable layout.spiral (archimedean or rectangular) and fontSize range; the full view compares how the placement path changes the cloud.',
  section: 'Mark',
  tags: ['wordCloud', 'layout.spiral', 'layout.fontSize', 'layout.rotate'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/mark/wordcloud.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
