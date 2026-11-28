// VStory example: addAction
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'addAction',
  summary:
    'Four rects appear from a DSL. After the story is built, story.addAction() adds a bounce for the third rect and a style change for the fourth into the same scene, without touching the DSL that was loaded.',
  section: 'Story & Player',
  tags: ['addAction', 'sceneId', 'bounce', 'style', 'Story'],
  docs: ['repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/story-player.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
