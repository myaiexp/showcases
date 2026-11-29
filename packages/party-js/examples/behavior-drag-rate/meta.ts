// party-js example: drag rate
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'drag rate',
  summary:
    'Three radial bursts with the same speed and no gravity: drag(1.5), drag(3) and drag(6). Each stops about speed / rate pixels from the centre.',
  section: 'Behaviors',
  tags: ['drag'],
  docs: [
    'repo/docs/src/content/docs/concepts/behaviors.mdx',
    'repo/src/behavior/drag.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
