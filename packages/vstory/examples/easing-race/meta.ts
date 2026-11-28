// VStory example: Easing race
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Easing race',
  summary:
    'Eight dots race to the right with moveTo, each with a different easing name: linear, quadIn, cubicOut, backOut, bounceOut, elasticOut, sineInOut and expoInOut. Their paths differ though they start and end together.',
  section: 'Actions',
  tags: ['easing', 'moveTo', 'bounceOut', 'elasticOut', 'backOut'],
  docs: ['repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/action.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
