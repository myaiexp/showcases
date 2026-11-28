// VStory example: Flicker easing
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Flicker easing',
  summary:
    'VStory registers flicker0 to flicker9 easings on top of the VRender ones. Used on a fade appear they make a rect blink on instead of fading in: more blinks as the number grows.',
  section: 'Actions',
  tags: ['easing', 'flicker', 'registerEasing', 'appear', 'fade'],
  docs: ['repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/action.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
