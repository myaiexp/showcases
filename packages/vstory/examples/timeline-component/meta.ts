// VStory example: Timeline component
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Timeline component',
  summary:
    'A Timeline character with four year labels. It appears with the default effect, then three state actions with the forward effect move the active point along the line, and one with backward steps it back.',
  section: 'Component characters',
  tags: ['Timeline', 'times', 'activeSymbolStyle', 'state', 'forward', 'backward', 'appear'],
  docs: [
    'repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/character.md',
    'repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/action.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
