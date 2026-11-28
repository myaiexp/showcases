// g2 example: groupX: a range per category
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "groupX: a range per category",
  summary:
    'Each state\'s population range as a bar, with a point per age group on top. groupX takes the minimum for y and the maximum for y1 within every x group.',
  section: "Transform",
  tags: ['groupX', 'min', 'max', 'y1', 'transpose'],
  docs: [
    'repo/site/docs/manual/core/transform/groupX.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
