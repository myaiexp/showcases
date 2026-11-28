// deck-gl example: TerrainLayer tiles and levels of detail
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "TerrainLayer tiles and levels of detail",
  summary:
    "A tiled TerrainLayer without a texture, drawn as wireframe meshes. Each tile's mesh follows its own height PNG within meshMaxError, and as the view zooms the tiles change level; onTileLoad and onTileUnload count the ones the layer holds.",
  section: 'Geo layers',
  tags: ["TerrainLayer","wireframe","meshMaxError","color","onTileLoad","minZoom","maxZoom","extent"],
  docs: ["repo/docs/api-reference/geo-layers/terrain-layer.md","repo/docs/api-reference/geo-layers/tile-layer.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
