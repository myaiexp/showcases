// quickdraw example: Editor and Store
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Editor and Store",
  summary:
    "The two objects behind every board: the editor (tool, theme, camera) and its store (snapshot, listen). A readout shows both change as a hand draws, with a counter of store.listen calls.",
  section: "Getting started",
  tags: ["editor.setTool", "fitContent", "setTheme", "store.getSnapshot", "store.listen"],
  docs: [
    "repo/apps/docs/content/index.mdx",
    "repo/apps/docs/content/core.mdx",
    "repo/packages/core/src/editor.js"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
