// VStory example: Bars leap in with barLeap
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Bars leap in with barLeap',
  summary:
    'Five bars jump up one after another with the barLeap effect while the axes and panel use the default appear. Payload items with a selector, \':not(bar)\' and \'bar\', give each part of the chart its own animation.',
  section: 'Chart actions',
  tags: ['appear', 'selector', 'barLeap', 'oneByOne', 'dimensionCount', 'VChart'],
  docs: ['repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/action.md', 'repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/character.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
