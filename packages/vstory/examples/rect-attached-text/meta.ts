// VStory example: Rect with attached text
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Rect with attached text',
  summary:
    'Three Rect characters, each a different graphic (plain, rounded with a stroke, shadowed) with options.text drawing a label centred on the rect. They scale in one by one; the text is a second graphic that rides along with the rect.',
  section: 'Component characters',
  tags: ['Rect', 'graphic', 'text', 'cornerRadius', 'stroke', 'shadow', 'scale'],
  docs: [
    'repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/character.md',
    'repo/docs/assets/api/en/graphic/rect.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
