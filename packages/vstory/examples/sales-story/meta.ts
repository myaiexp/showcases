// VStory example: a three-scene story about one bar chart
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Sales story in three scenes',
  summary:
    "One act, three scenes played in order. The title types itself in while the bars grow one by one; the next scene highlights the leading region by fading every other bar (highlight with inverse) and slides in a caption; the last, after a delay, swaps in next year's numbers with the update action and moves the highlight to the new leader.",
  section: 'Highlights',
  tags: ['acts', 'scenes', 'delay', 'typewriter', 'oneByOne', 'highlight', 'inverse', 'update', 'disappear'],
  docs: [
    'repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/dsl.md',
    'repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/action.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
