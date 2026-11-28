// VStory example: the pie chart story from the npm usage page
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Pie chart appears',
  summary:
    'The story from "How to Reference VStory": imported from npm (registerAll, Story, Player), one VChart pie of the elements in the Earth\'s crust with a title, a legend and labels, appearing over three seconds. The chart\'s default appear runs each part in its own way: sectors sweep in, the legend and title fade.',
  section: 'Basics',
  tags: ['registerAll', 'Story', 'Player', 'VChart', 'pie', 'appear'],
  docs: ['repo/docs/assets/guide/en/tutorial_docs/Basic/How_to_Import_VStory.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
