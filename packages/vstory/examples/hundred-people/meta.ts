// VStory example: a unit chart of 100 people told in three steps
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'One hundred people',
  summary:
    'A Unit character lays out 100 dots, one per person, and the story recolours them in steps: style actions replace the units list (which ranges get which colour) and animate the change, while big numbers and captions slide in beside the grid at the same moments.',
  section: 'Highlights',
  tags: ['Unit', 'units', 'range', 'style', 'Text', 'appear', 'startTime'],
  docs: [
    'repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/character.md',
    'repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/action.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
