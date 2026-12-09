// blockly example: Scroll Options: Wheel and Edge Scroll
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Scroll Options: Wheel and Edge Scroll",
  summary: "With the plugin, dragging a block near the edge scrolls the workspace and the wheel scrolls it too. Two toggles turn each behaviour on and off; edge speeds can be tuned.",
  section: "Workspace Plugins",
  tags: ["@blockly/plugin-scroll-options","ScrollOptions","ScrollBlockDragger","ScrollMetricsManager","enableEdgeScroll","enableWheelScroll","updateEdgeScrollOptions"],
  docs: [
    "repo/packages/plugins/scroll-options/README.md"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
