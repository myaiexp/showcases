// g2 example: Text mark as labels
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Text mark as labels',
  summary:
    'A text mark over bars: each label is positioned by the same x and y as its interval, with encode.text pulling the value and style.dy lifting it above the bar.',
  section: 'Mark',
  tags: ['text', 'interval', 'encode.text', 'style.dy', 'textAlign'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/mark/text.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
