// VStory example: Several effects at once
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Several effects at once',
  summary:
    'The effect field of an appear action takes an array: here fade with scale, wipe with move, and scale with move. Every effect in the list runs on the character together, with the same duration and easing.',
  section: 'Actions',
  tags: ['appear', 'effect', 'fade', 'scale', 'wipe', 'move', 'array'],
  docs: ['repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/action.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
