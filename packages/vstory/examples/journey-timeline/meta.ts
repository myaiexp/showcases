// VStory example: a company history stepped along a Timeline character
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Journey on a timeline',
  summary:
    "A Timeline character with five years appears, then state actions with the forward effect move its active point one year at a time. In step with them, each year's icon (an Image) and caption (a Text) appear in the middle of the canvas and fade before the next one arrives.",
  section: 'Highlights',
  tags: [
    'Timeline',
    'state',
    'forward',
    'activeSymbolStyle',
    'activeLabelStyle',
    'Image',
    'Text',
    'startTime',
  ],
  docs: [
    'repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/character.md',
    'repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/action.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
