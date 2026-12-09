// tsparticles example: Frame rate limit
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Frame rate limit',
  summary: 'fpsLimit throttles drawing. At 10 the same motion steps visibly; at 60 it is smooth.',
  section: 'Root Options',
  tags: ['fpsLimit'],
  docs: ['repo/markdown/Options.md'],
  provenance: 'pure',
  added: '2026-12-09',
});
