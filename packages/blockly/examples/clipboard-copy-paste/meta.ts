// blockly example: Copy and Paste with the Clipboard API
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Copy and Paste with the Clipboard API",
  summary: "The clipboard namespace copies a block to a JSON-like copy data object and pastes it, optionally at a coordinate. The panel shows the copied data; Ctrl+C and Ctrl+V do the same by key.",
  section: "Copy & Paste",
  tags: ["clipboard.copy","clipboard.paste","ICopyData","getLastCopiedData"],
  docs: [
    "repo/packages/docs/docs/guides/configure/copy-paste.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
