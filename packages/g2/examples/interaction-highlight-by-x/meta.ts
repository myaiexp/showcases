// g2 example: Highlight every bar at one x
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Highlight every bar at one x',
  summary:
    'Age groups side by side for six states. elementHighlightByX highlights every bar at the hovered x, so a whole state lights up, and a shared tooltip lists all its bars.',
  section: 'Interaction',
  tags: ['elementHighlightByX', 'dodgeX', 'tooltip.shared'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/interaction/elementHighlightByX.en.md',
    'repo/site/docs/manual/core/transform/dodgeX.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
