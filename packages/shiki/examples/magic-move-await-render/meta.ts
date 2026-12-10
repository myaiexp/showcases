// shiki example: Magic Move awaiting render() between steps
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Magic Move awaiting render() between steps",
  summary:
    'Each render() returns a promise, and a log records when it resolved. Switch off the awaiting and the next step interrupts the running one, whose promise then resolves early.',
  section: "@shikijs/magic-move",
  tags: ['MagicMoveRenderer', 'render', 'Promise'],
  docs: [
    'repo/docs/packages/magic-move.md',
    'repo/packages/magic-move/src/core.ts',
    'repo/packages/magic-move/src/renderer.ts',
    'repo/packages/magic-move/src/types.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
