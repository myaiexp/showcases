// VStory example: rootConfig merged over the spec
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'rootConfig merged over the spec',
  summary:
    'The spec says vertical bars and rootConfig, merged over it last, turns them horizontal with swapped fields, a teal fill and its own axes. rootConfig takes any VChart spec fields.',
  section: 'Chart characters',
  tags: ['VChart', 'options.rootConfig', 'spec', 'direction'],
  docs: ['repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/character.md', 'repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/dsl.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
