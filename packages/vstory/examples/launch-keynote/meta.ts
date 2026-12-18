// VStory example: a product launch told as three slides
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Launch keynote',
  summary:
    'A keynote in three scenes on one canvas. A logo scales in, the title types itself and the slide leaves upward (moveTo, disappear); three feature cards made of a Rect and an Image arrive one by one, one icon bounces, and they shrink away (scaleTo); finally an area chart draws itself in on a dark VChart theme.',
  section: 'Highlights',
  tags: [
    'scenes',
    'Text',
    'Image',
    'Rect',
    'VChart',
    'appear',
    'typewriter',
    'moveTo',
    'scaleTo',
    'bounce',
    'disappear',
  ],
  docs: [
    'repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/action.md',
    'repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/character.md',
    'repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/dsl.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
