// paper-js example: onDraw: replace the drawing
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "onDraw: replace the drawing",
  summary:
    "Returning false from Item#onDraw replaces the item's drawing: a circle is painted as rings of canvas dots instead.",
  section: "Live effects and drawing",
  tags: ['onDraw','DrawEvent','preventDefault'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: ['repo/content/08-Reference/Item/class.txt','repo/content/08-Reference/DrawEvent/class.txt'],
  provenance: 'pure',
  added: '2026-11-28',
});
