// deck-gl example: MVTLayer data as TileJSON
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "MVTLayer data as TileJSON",
  summary:
    "data can be a TileJSON URL instead of a URL template. The layer fetches the document, loads the tiles it lists within its zoom range, and hands the parsed TileJSON to onDataLoad, shown here.",
  section: 'Geo layers',
  tags: ["MVTLayer","data","onDataLoad","TileJSON","loadOptions"],
  docs: ["repo/docs/api-reference/geo-layers/mvt-layer.md","repo/docs/api-reference/core/layer.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
