// VStory example: Two charts layered by zIndex
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Two charts layered by zIndex',
  summary:
    'A pie overlaps a line chart. The pie is declared first but has zIndex 3 against the line\'s 1, so it covers the line; zIndex alone decides which character is on top.',
  section: 'Chart characters',
  tags: ['VChart', 'zIndex', 'position', 'characters'],
  docs: ['repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/character.md', 'repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/dsl.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
