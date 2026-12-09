// blockly example: Events in the Flyout
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Events in the Flyout",
  summary: "A listener on the flyout workspace sees what happens inside the toolbox, such as block field edits there, separate from the main workspace events.",
  section: "Events",
  tags: ["getFlyout","getWorkspace","addChangeListener"],
  docs: [
    "repo/packages/docs/docs/guides/configure/events.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
