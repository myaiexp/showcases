// tsparticles example: Canvas mask: image data URL
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Canvas mask: image data URL",
  summary:
    "canvasMask.image loads a picture and makes particles of its pixels; here the picture is drawn on a canvas, encoded as a data: URL, so nothing is fetched.",
  section: "Plugins",
  tags: ["canvasMask.image", "data: URL", "canvasMask.scale"],
  docs: ["repo/markdown/Options/Plugins/CanvasMask.md", "repo/plugins/canvasMask/README.md"],
  provenance: 'pure',
  added: '2026-12-09',
});
