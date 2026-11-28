// g2 example: parallel: cars across seven axes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "parallel: cars across seven axes",
  summary:
    'Every car as one line through parallel axes, one per measurement. The parallel coordinate spreads the position channels over vertical axes, each with its own scale.',
  section: "Coordinate",
  tags: ['coordinate', 'parallel', 'position', 'line'],
  docs: [
    'repo/site/docs/manual/core/coordinate/parallel.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
