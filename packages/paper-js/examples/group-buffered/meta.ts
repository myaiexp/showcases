// paper-js example: Group: buffered
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Group: buffered",
  summary:
    "Six hundred circles in a buffered Group: a counter in a child's onDraw shows the group is only redrawn when it changes, not when a ball moves over it.",
  section: "Clipping and blending",
  tags: ['Group#buffered','onDraw'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: ['repo/content/08-Reference/Group/class.txt','repo/content/08-Reference/Item/class.txt','repo/CHANGELOG.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
