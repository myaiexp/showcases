// VStory example: Scene delay
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Scene delay',
  summary:
    'Three scenes each slide a bar in over 1.2 seconds. The first has no delay, the second a delay of minus 800 ms so it overlaps the end of the first, and the third a delay of plus 700 ms so a gap opens before it.',
  section: 'Story & Player',
  tags: ['scene', 'delay', 'negative delay', 'acts'],
  docs: ['repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/dsl.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
