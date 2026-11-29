// dotlottie example: Rounded corners, pucker/bloat, zig-zag, twist and offset
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Rounded corners, pucker/bloat, zig-zag, twist and offset',
  summary:
    'Modifiers sit in a group after the path they change. `rd` rounds corners, `pb` pulls vertices in or pushes them out, `zz` zig-zags the outline, `tw` twists it and `op` offsets it. Each is animated here; the ones ThorVG renders are kept and the rest are noted.',
  section: 'Lottie JSON',
  tags: ['rd', 'pb', 'zz', 'tw', 'op', 'mm', 'modifiers'],
  docs: [
    'repo/docs/shapes.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
