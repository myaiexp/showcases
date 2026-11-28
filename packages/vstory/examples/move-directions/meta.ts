// VStory example: Move from every side
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Move from every side',
  summary:
    'Eight small rects fly in from top, bottom, left, right and the four corners, set by the pos parameter of the move effect. The top row travels at a variable speed, the bottom row sets isVariableSpeed to false so every one covers the same distance.',
  section: 'Actions',
  tags: ['appear', 'move', 'pos', 'isVariableSpeed'],
  docs: ['repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/action.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
