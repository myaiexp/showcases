// VStory example: Add and remove characters
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Add and remove characters',
  summary:
    'Eight circles are added one by one with addCharacter, each with an appear action at its own startTime, and the caption with addCharacterWithAppear. Then removeCharacter takes out every other circle, which also drops its actions, so only four circles ever appear.',
  section: 'Story & Player',
  tags: ['addCharacter', 'addCharacterWithAppear', 'removeCharacter', 'Story', 'player.play(-1)'],
  docs: ['repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/story-player.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
