// dotlottie example: A ten-second countdown
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A ten-second countdown',
  summary:
    'text2.json is a countdown built from ten text layers and ten shape layers, each pair visible for one second, so the digits appear and wipe away as the frames advance. The page only reads `currentFrame` and turns it into the seconds left.',
  section: 'Text and fonts',
  tags: ['text layer', 'ip', 'op', 'currentFrame', 'frame event'],
  docs: [
    'repo/docs/text.md',
    'repo/docs/layers.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
