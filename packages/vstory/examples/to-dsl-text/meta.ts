// VStory example: toDSL as text
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'toDSL as text',
  summary:
    'A story built only with addCharacter calls shows the DSL it ended up with: story.toDSL() is printed as JSON beside it. The characters and acts match what the calls described.',
  section: 'Story & Player',
  tags: ['toDSL', 'addCharacter', 'IStoryDSL', 'JSON'],
  docs: [
    'repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/story-player.md',
    'repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/dsl.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
