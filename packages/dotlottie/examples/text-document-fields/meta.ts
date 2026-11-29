// dotlottie example: Text document fields: stroke, tracking, line height
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Text document fields: stroke, tracking, line height',
  summary:
    'A text document does more than words. `sc` and `sw` outline the glyphs, `tr` spaces the letters, `lh` sets the distance between lines and `s` the size. They are changed here through the slot API, with a three-line string whose lines are separated by carriage returns.',
  section: 'Text and fonts',
  tags: ['setTextSlot', 'TextDocument', 'sc', 'sw', 'tr', 'lh', 's', 'fc'],
  docs: [
    'repo/docs/text.md',
    'repo/references/dynamic-slots.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/api/reference-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
