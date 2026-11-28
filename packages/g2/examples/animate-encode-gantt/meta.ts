// g2 example: Animation encoded from data
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Animation encoded from data",
  summary:
    'A schedule whose bars grow in at the time they start and take as long as the task does. enterDelay and enterDuration are encoded from startTime and endTime.',
  section: "Animate",
  tags: ['animate', 'enter', 'enterDelay', 'enterDuration', 'encode', 'transpose'],
  docs: [
    'repo/site/docs/manual/core/animate/overview.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
