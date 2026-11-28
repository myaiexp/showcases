// paper-js example: Keyboard: Key.isDown and modifiers
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Keyboard: Key.isDown and modifiers",
  summary:
    "Key.isDown(\"a\") and event.modifiers.shift change what a mouse move does: add a segment, or drag the last one.",
  section: "Interaction",
  tags: ["Key.isDown","ToolEvent#modifiers","Tool#onMouseMove"],
  docs: ["repo/content/07-Tutorials/04-Interaction/04-Keyboard Interaction/tutorial.txt","repo/content/08-Reference/Key/class.txt","repo/content/08-Reference/ToolEvent/class.txt"],
  provenance: 'pure',
  added: '2026-11-28',
});
