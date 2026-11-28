// VStory example: Chart parts appear one by one
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Chart parts appear one by one',
  summary:
    'The axes appear first, then the bars grow, then the value labels and finally the legend, each from its own appear action with a selector (axes, bar, label, legends) and start time.',
  section: 'Chart actions',
  tags: ['appear', 'selector', 'axes', 'label', 'legends', 'startTime'],
  docs: ['repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/action.md', 'repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/character.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
