// VStory example: Table parts appear by selector
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Table parts appear by selector',
  summary:
    'The column header wipes in from the top and the body rows then fade in one by one. A table\'s appear payload takes the selectors colHeader, rowHeader and body, each with its own animation.',
  section: 'Table characters',
  tags: ['VTable', 'appear', 'selector', 'colHeader', 'body', 'oneByOne'],
  docs: ['repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/character.md', 'repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/action.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
