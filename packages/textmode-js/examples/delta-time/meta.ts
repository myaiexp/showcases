// textmode-js example: Delta time
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Delta time',
  summary:
    'Two dots cross the grid at the same nominal speed, one advanced by deltaTime() and one by a fixed step per frame. Lowering the frame rate shows the first keeping pace and the second falling behind.',
  section: 'Animation and Timing',
  tags: ['deltaTime', 'frameRate', 'targetFrameRate'],
  docs: ['repo/docs/animation-and-timing.md', 'repo/api/textmode.js/classes/Textmodifier/methods/deltaTime.md', 'repo/api/textmode.js/classes/Textmodifier/methods/frameRate.md', 'repo/api/textmode.js/classes/Textmodifier/methods/targetFrameRate.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
