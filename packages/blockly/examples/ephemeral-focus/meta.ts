// blockly example: Ephemeral Focus
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Ephemeral Focus",
  summary: "A text box beside the workspace takes ephemeral focus while you type in it, which pauses Blockly's focus system so its shortcuts do not eat your keys. Returning it hands focus back.",
  section: "Keyboard & Focus",
  tags: ["takeEphemeralFocus","ephemeralFocusTaken","ReturnEphemeralFocus"],
  docs: [
    "repo/packages/docs/docs/guides/configure/focus.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
