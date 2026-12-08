// quickdraw example: Remote Laser
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Remote Laser",
  summary:
    "Peer A’s laser trail, read with editor.getScribbles(), is copied to peer B every frame with setRemoteScribbles. Laser strokes are not records, so neither store changes.",
  section: "Real-time sync",
  tags: ["getScribbles", "setRemoteScribbles", "laser"],
  docs: [
    "repo/apps/docs/content/sync.mdx",
    "repo/packages/core/src/editor.js",
    "repo/packages/core/types/index.d.ts"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
