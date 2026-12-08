// tegaki example: Annotate Text, Lines or Words
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Annotate Text, Lines or Words",
  summary:
    "annotatePlugin's target chooses what each mark goes on: the whole text, each line or each word, and pick narrows it to just the Nth one counting from 1 (0 marks every one). Selects and a slider try the combinations on a two-line text.",
  section: "Style plugins",
  tags: ["annotatePlugin","target","pick"],
  docs: [
    "repo/packages/website/src/content/docs/api/renderer.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
