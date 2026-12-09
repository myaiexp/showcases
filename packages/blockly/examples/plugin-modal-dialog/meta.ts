// blockly example: Modal Dialog
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Modal Dialog",
  summary: "The Modal plugin gives a titled dialog with an overlay. This one holds help text; it closes on Escape or an overlay click, and the card opens and closes it in turn. Its constructor takes a title first.",
  section: "Workspace Plugins",
  tags: ["@blockly/plugin-modal","Modal","show","hide","shouldCloseOnEsc","shouldCloseOnOverlayClick","renderContent_"],
  docs: [
    "repo/packages/plugins/modal/README.md"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
