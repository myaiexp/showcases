// VStory example: Style one mark with markStyle
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Style one mark with markStyle',
  summary:
    'One bar, Tuesday\'s, turns red with rounded top corners while the rest keep the default look. markStyle finds it by seriesMatch (the bar series), markName and the datum\'s month through itemKeys and itemKeyMap.',
  section: 'Chart characters',
  tags: ['VChart', 'options.markStyle', 'seriesMatch', 'itemKeys', 'itemKeyMap'],
  docs: ['repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/character.md', 'repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/dsl.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
