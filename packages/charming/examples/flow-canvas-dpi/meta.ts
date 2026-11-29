// charming example: Canvas width, height and dpi
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Canvas width, height and dpi",
  summary:
    "cm.canvas takes a CSS width and height and a dpi, the pixel ratio of its backing store. Three renderers of the same CSS size draw the same scene at different dpi, shown with pixelated scaling so you can see what each one holds. A low dpi is a cheap way to draw big scenes blurrily.",
  section: "Flow",
  tags: ["cm.canvas", "width", "height", "dpi", "renderer.node"],
  docs: ["repo/docs/flow.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
