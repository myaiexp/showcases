// party-js example: Emitting from the whole pane
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Emitting from the whole pane",
  summary:
    "Replacement for party.Rect.fromScreen(): emitFrom({ type: \"rect\", width, height }) starts the pieces anywhere across the pane while they fall and fade.",
  section: "Migrating from v2",
  tags: ['createEffect', 'emitFrom', 'RectEmissionShape', 'randomOrientation', 'randomSpin'],
  docs: [
    'repo/docs/src/content/docs/migrating-from-v2.mdx',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
