// pts example: Tempo Shaping
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Tempo Shaping',
  summary:
    'Seven balls cross the canvas on the same two-beat count, each with a different easing: linear, quadratic, cubic, elastic, bounce, sine and Num.cycle.',
  section: 'Animation',
  tags: ['Tempo.every', 'Shaping.elasticOut', 'Shaping.bounceOut', 'Shaping.cubicOut', 'Num.cycle'],
  docs: ['repo/guide/md/_0700_Animation.md', 'repo/docs.md', 'repo/src/Play.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
