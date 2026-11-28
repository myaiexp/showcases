// VStory example: Text characters with different graphic styles
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Text character styles',
  summary:
    'Five Text characters, each with a different look set in options.graphic: bold, italic, underlined, struck through and outlined. They fade in one after another, and a caption names the attributes. Text takes the VRender text attributes straight in graphic.',
  section: 'Component characters',
  tags: [
    'Text',
    'graphic',
    'fontSize',
    'fontWeight',
    'fontStyle',
    'underline',
    'lineThrough',
    'stroke',
    'position',
  ],
  docs: [
    'repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/character.md',
    'repo/docs/assets/api/en/graphic/text.md',
    'repo/docs/assets/api/en/common/text.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
