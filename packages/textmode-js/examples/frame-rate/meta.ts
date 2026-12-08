// textmode-js example: Frame rate
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Frame rate',
  summary:
    'frameRate(n) sets the target and frameRate() with no argument returns the measured rate, printed beside targetFrameRate(). A bar sweeping once a second shows how coarse low rates look.',
  section: 'Animation and Timing',
  tags: ['frameRate', 'targetFrameRate'],
  docs: ['repo/docs/animation-and-timing.md', 'repo/api/textmode.js/classes/Textmodifier/methods/frameRate.md', 'repo/api/textmode.js/classes/Textmodifier/methods/targetFrameRate.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
