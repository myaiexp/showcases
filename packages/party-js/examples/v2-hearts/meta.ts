// party-js example: v2 hearts, in v3
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "v2 hearts, in v3",
  summary:
    "The hearts effect from the v2 docs as one createEffect call: an SVG path scaled into the 1x1 shape box, a pulse behavior, a gradient and a cone of velocities.",
  section: "Migrating from v2",
  tags: ['createEffect', 'Path2D', 'PathShape', 'gradient', 'cone', 'emitFrom', 'fade', 'Behavior'],
  docs: [
    'repo/docs/src/content/docs/migrating-from-v2.mdx',
    'repo/docs/src/content/docs/concepts/shapes.mdx',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
