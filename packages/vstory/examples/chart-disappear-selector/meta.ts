// VStory example: Chart parts disappear by selector
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Chart parts disappear by selector',
  summary:
    'A bar chart appears, then its bars shrink away while the axes stay, and last everything else fades. disappear takes the same selectors as appear.',
  section: 'Chart actions',
  tags: ['disappear', 'selector', ':not', 'grow'],
  docs: ['repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/action.md', 'repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/character.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
