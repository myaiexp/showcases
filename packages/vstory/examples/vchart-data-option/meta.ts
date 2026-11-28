// VStory example: Chart data from options.data
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Chart data from options.data',
  summary:
    'A bar chart whose spec names a dataset but holds no rows; options.data merges the real values in by data id. It is how a DSL keeps data apart from the chart\'s look.',
  section: 'Chart characters',
  tags: ['VChart', 'options.data', 'spec', 'appear'],
  docs: ['repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/character.md', 'repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/dsl.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
