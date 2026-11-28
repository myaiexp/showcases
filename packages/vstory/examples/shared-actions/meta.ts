// VStory example: One action, many characters
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'One action, many characters',
  summary:
    'The characterId of an action can be an array: one entry drives six rects together with the same appear, style and disappear actions, while a second entry gives one of them an extra bounce.',
  section: 'Actions',
  tags: ['characterId', 'characterActions', 'appear', 'style', 'bounce'],
  docs: [
    'repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/action.md',
    'repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/dsl.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
