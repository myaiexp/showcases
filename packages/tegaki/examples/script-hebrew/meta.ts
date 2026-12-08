// tegaki example: Hebrew Right to Left
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Hebrew Right to Left',
  summary:
    'Hebrew in the Suez One bundle runs right to left; with direction rtl the lines start at the right edge, the strokes are laid out in the same order as the real text, and a long phrase wraps onto a second line.',
  section: 'Shaping and scripts',
  tags: ['suez-one', 'Hebrew', 'direction rtl', 'bidi'],
  docs: [
    'repo/packages/website/src/content/docs/getting-started.mdx',
    'repo/packages/website/src/content/docs/api/renderer.mdx',
    'repo/packages/renderer/src/core/engine.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
