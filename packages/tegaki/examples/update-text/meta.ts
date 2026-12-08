// tegaki example: Update the Text
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Update the Text',
  summary:
    'engine.update({ text }) swaps the text of a live engine without rebuilding it; calling engine.restart() writes the new text from the first stroke, and a text field in the full view feeds it.',
  section: 'Vanilla engine',
  tags: ['engine.update', 'text', 'restart'],
  docs: [
    'repo/packages/website/src/content/docs/frameworks/vanilla.mdx',
    'repo/packages/renderer/src/core/types.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
