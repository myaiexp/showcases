// VStory example: Highlight action on a chart
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Highlight action on a chart',
  summary:
    'The highlight action recolours the bar whose datum matches value (Wednesday), then with inverse recolours all the others in grey. Style and animation go in the payload.',
  section: 'Chart actions',
  tags: ['highlight', 'value', 'inverse', 'style', 'animation'],
  docs: ['repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/action.md', 'repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/character.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
