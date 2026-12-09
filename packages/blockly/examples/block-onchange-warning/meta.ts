// blockly example: Block onchange Warning
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Block onchange Warning",
  summary: "A valve block shows a warning icon until a number is plugged into it. Its extension calls setOnChange, so the warning is re-evaluated after every change anywhere on the workspace.",
  section: "Events",
  tags: ["setOnChange","setWarningText","Extensions.register","extensions"],
  docs: [
    "repo/packages/docs/docs/guides/configure/events.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
