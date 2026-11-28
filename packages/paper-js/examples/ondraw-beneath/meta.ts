// paper-js example: onDraw: draw beneath
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "onDraw: draw beneath",
  summary:
    "Item#onDraw receives the canvas context in the item's coordinates; a radial glow is painted beneath a star before its default drawing.",
  section: "Live effects and drawing",
  tags: ['onDraw','DrawEvent','context'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: ['repo/content/08-Reference/Item/class.txt','repo/content/08-Reference/DrawEvent/class.txt','repo/CHANGELOG.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
