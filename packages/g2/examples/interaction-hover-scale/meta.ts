// g2 example: Slices that grow under the pointer
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Slices that grow under the pointer',
  summary:
    'A donut of browser market share where the slice under the pointer grows and casts a shadow. The full view sets the scale factor; cards send a ghost pointer round the ring.',
  section: 'Interaction',
  tags: ['elementHoverScale', 'scale', 'shadow', 'theta', 'innerRadius'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/interaction/elementHoverScale.en.md',
    'repo/site/docs/manual/core/coordinate/theta.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
