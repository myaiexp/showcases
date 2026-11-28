// VStory example: Acts and scenes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Acts and scenes',
  summary:
    'A DSL with two acts of two scenes each. Scenes play one after another inside an act and the acts follow each other; every scene has its own coloured panel and a label with its act and scene id that appear and leave inside it.',
  section: 'Story & Player',
  tags: ['acts', 'scenes', 'IStoryDSL', 'appear', 'disappear'],
  docs: [
    'repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/dsl.md',
    'repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/action.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
