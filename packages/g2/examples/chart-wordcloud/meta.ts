// g2 example: Word cloud
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Word cloud',
  summary:
    'Chart-making vocabulary sized by weight with the wordCloud mark: layout.spiral picks the placement path and layout.fontSize the size range, colour is one per word.',
  section: 'Chart Gallery',
  tags: ['wordCloud', 'layout.spiral', 'layout.fontSize', 'encode.color'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/charts/wordcloud.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
