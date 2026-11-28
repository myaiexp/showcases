// g2 example: Hatched fills drawn with the G API
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Hatched fills drawn with the G API',
  summary:
    'Mean penguin mass by island and species with hatched bars. Each fill is a small G scene, a rect holding a diagonal path, made with the chart canvas document and returned as { image, repetition }.',
  section: 'Extra Topics',
  tags: ['pattern', 'style.fill', 'repetition', 'getContext', 'document.createElement'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/extra-topics/pattern.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
