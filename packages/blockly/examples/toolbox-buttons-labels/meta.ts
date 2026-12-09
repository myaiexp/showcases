// blockly example: Buttons and Labels in the Flyout
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Buttons and Labels in the Flyout",
  summary: "A flyout with a styled label, a plain label and a button. Pressing the button runs the callback registered under its callbackKey and adds a block to the workspace.",
  section: "Toolbox",
  tags: ["kind: label","kind: button","web-class","callbackKey","registerButtonCallback"],
  docs: [
    "repo/packages/docs/docs/guides/configure/toolboxes/buttons.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
