// party-js example: gravity strengths
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'gravity strengths',
  summary:
    'The same launch under gravity(400), gravity(1200) and a negative strength that pulls particles up, like bubbles.',
  section: 'Behaviors',
  tags: ['gravity'],
  docs: [
    'repo/docs/src/content/docs/concepts/behaviors.mdx',
    'repo/src/behavior/gravity.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
