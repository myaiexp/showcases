// quickdraw example: Images in the Document
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Images in the Document",
  summary:
    "importImageBlobs turns a PNG blob painted on a canvas into an asset record holding a data URL, plus an image shape. The readout lists the assets and the snapshot size growing with each picture.",
  section: "Persistence",
  tags: ["importImageBlobs", "AssetRecord", "getSnapshot"],
  docs: [
    "repo/apps/docs/content/persistence.mdx",
    "repo/packages/core/src/editor.js",
    "repo/packages/core/types/index.d.ts"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
