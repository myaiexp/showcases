// VStory example: Table conditional formatting
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Table conditional formatting',
  summary:
    'Units above 400 turn red on pink and revenue under 1000 turns blue and italic. options.conditionFormat takes style rules with a condition operator, a value, a format and a cell range.',
  section: 'Table characters',
  tags: ['VTable', 'options.conditionFormat', 'enableConditionFormat', 'GREATER', 'LESS'],
  docs: ['repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/character.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
