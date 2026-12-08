// pts example: Shaping Race
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Shaping Race',
  summary:
    'Eight dots race along lanes on one clock. Num.cycle turns the time into 0, 1 and back using a different Shaping method per lane, and Num.lerp places each dot.',
  section: 'Num & Shaping',
  tags: ['Num.cycle', 'Num.lerp', 'Shaping.sineInOut', 'Shaping.elasticOut', 'Shaping.bounceOut', 'Shaping.cliff'],
  docs: ['repo/docs.md', 'repo/src/Num.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
