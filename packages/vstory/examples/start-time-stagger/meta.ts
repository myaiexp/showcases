// VStory example: startTime stagger
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'startTime stagger',
  summary:
    'Twelve dots appear in a wave: the startTime of each action is a multiple of its index. The startTime field of the action and the startTime inside the animation block add together, so a second row is delayed by the inner one.',
  section: 'Actions',
  tags: ['startTime', 'stagger', 'appear', 'animation.startTime'],
  docs: ['repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/action.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
