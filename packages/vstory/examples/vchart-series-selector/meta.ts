// VStory example: Series by selector
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Series by selector',
  summary:
    'A combined chart of purple bars and a dashed red average line. options.series reaches the bar series by index 0 and the line series by its id with #avg, merging style into each entry of spec.series.',
  section: 'Chart characters',
  tags: ['VChart', 'options.series', 'selector', 'ModelSelector', 'common chart'],
  docs: ['repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/character.md', 'repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/dsl.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
