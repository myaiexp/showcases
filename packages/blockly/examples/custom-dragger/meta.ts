// blockly example: A Custom Dragger
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "A Custom Dragger",
  summary: "A Dragger subclass is injected through plugins.blockDragger. It reports onDragStart, onDrag and onDragEnd for every drag, so you can see what a dragger coordinates.",
  section: "Dragging",
  tags: ["plugins.blockDragger","dragging.Dragger","onDragStart","onDrag","onDragEnd","IDragger"],
  docs: [
    "repo/packages/docs/docs/guides/configure/dragging/dragger.mdx",
    "repo/packages/docs/docs/guides/configure/customization.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
