// VStory example: Update action swaps single data rows
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Update action swaps single data rows',
  summary:
    'The update action in its second form: a data array of sourceValue and targetValue pairs finds rows by matching fields and swaps them, here Monday up and Friday down.',
  section: 'Chart actions',
  tags: ['update', 'sourceValue', 'targetValue', 'data id'],
  docs: ['repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/action.md', 'repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/character.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
