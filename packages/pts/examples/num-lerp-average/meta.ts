// pts example: Lerp And Average
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Lerp And Average',
  summary:
    'Num.average finds the middle of seven wandering dots, and a chain of followers chases the pointer with Num.lerp, each trailing the one before. Num.sum is read out beside it.',
  section: 'Num & Shaping',
  tags: ['Num.average', 'Num.sum', 'Num.lerp'],
  docs: ['repo/docs.md', 'repo/src/Num.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
