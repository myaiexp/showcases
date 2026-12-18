// VStory example: the Basic DSL tutorial's dashboard
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Dashboard assembles',
  summary:
    'The dashboard from the "A Basic DSL" tutorial on a 1920×1080 canvas: a WaveScatter water-level panel, radar, rose, gauge, bar and area charts, and a title. One scene runs three actions in parallel: a plain appear for most panels, a one-by-one appear for the bar and rose charts, and a bounce on every panel.',
  section: 'Highlights',
  tags: ['WaveScatter', 'VChart', 'Text', 'appear', 'oneByOne', 'dimensionCount', 'bounce', 'panel'],
  docs: [
    'repo/docs/assets/guide/en/tutorial_docs/Basic/A_Basic_DSL.md',
    'repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/dsl.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
