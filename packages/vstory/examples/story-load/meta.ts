// VStory example: Story.load
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Story.load',
  summary:
    'The Story starts empty, with null instead of a DSL; the Player is created and initialised, and only then is a DSL handed to story.load(). Two rects appear as soon as it is loaded.',
  section: 'Story & Player',
  tags: ['Story', 'load', 'null', 'Player', 'init'],
  docs: ['repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/story-player.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
