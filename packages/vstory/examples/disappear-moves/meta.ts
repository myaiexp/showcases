// VStory example: Disappear by moving out
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Disappear by moving out',
  summary:
    'Four rects leave with the move disappear effect towards the right, left, top and bottom, set by pos. After the move they are hidden, and the story ends with an empty stage until it replays.',
  section: 'Actions',
  tags: ['disappear', 'move', 'pos'],
  docs: ['repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/action.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
