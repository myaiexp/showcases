// tsparticles example: Zoom plugin
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Zoom plugin",
  summary:
    "With the zoom plugin on, the mouse wheel and pinch zoom the scene around the pointer, clamped between min and max.",
  section: "Plugins",
  tags: ["zoom.enable", "zoom.min", "zoom.max", "canvas.setZoom"],
  docs: ["repo/markdown/Options/Plugins/Zoom.md", "repo/plugins/zoom/README.md"],
  provenance: 'pure',
  added: '2026-12-09',
});
