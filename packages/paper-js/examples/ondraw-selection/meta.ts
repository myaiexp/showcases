// paper-js example: onDrawSelection: custom selection
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "onDrawSelection: custom selection",
  summary:
    "Item#onDrawSelection draws diamond handles for a selected path in view pixels, using event.matrix, and drops the default selection drawing.",
  section: "Live effects and drawing",
  tags: ['onDrawSelection','selected','Matrix'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: ['repo/content/08-Reference/Item/class.txt','repo/content/08-Reference/DrawEvent/class.txt','repo/CHANGELOG.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
