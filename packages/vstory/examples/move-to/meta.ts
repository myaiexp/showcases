// VStory example: MoveTo action
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'MoveTo action',
  summary:
    'A circle visits the four corners of a square path through four moveTo actions, each with a destination x and y. The destination is a position in the story, and the easing shapes every leg.',
  section: 'Actions',
  tags: ['moveTo', 'destination', 'startTime', 'easing'],
  docs: ['repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/action.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
