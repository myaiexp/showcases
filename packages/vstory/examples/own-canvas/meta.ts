// VStory example: Story on your own canvas
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Story on your own canvas',
  summary:
    'Instead of a dom container the Story is given a canvas element made in code, at the design size and stretched by CSS. The same story is drawn on it and played with a Player that loops with play(1).',
  section: 'Story & Player',
  tags: ['Story', 'canvas', 'width', 'height', 'player.play(1)'],
  docs: ['repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/story-player.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
