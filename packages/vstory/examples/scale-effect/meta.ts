// VStory example: Scale appear and disappear
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Scale appear and disappear',
  summary:
    'Three rects appear with the scale effect and leave with it again. The ratio parameter in the animation block sets the size they grow from: 0 for nothing, 0.5 for half size, 0.8 for nearly full. Disappear always shrinks to nothing.',
  section: 'Actions',
  tags: ['appear', 'disappear', 'scale', 'ratio', 'easing'],
  docs: ['repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/action.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
