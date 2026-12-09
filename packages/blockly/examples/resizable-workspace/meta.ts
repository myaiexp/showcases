// blockly example: Resizable Workspace
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Resizable Workspace",
  summary: "Drag the slider to resize the injection div; the page calls svgResize so the workspace and toolbox fill the new size. Blockly resizes itself only on window resize.",
  section: "Workspace",
  tags: ["svgResize","inject","ResizeObserver"],
  docs: [
    "repo/packages/docs/docs/guides/configure/resizable.mdx",
    "repo/packages/docs/docs/guides/configure/fixed-size.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
