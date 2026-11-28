// deck-gl example: Tile3DLayer basics
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Tile3DLayer basics",
  summary:
    "A 3D Tiles tileset.json whose b3dm tiles hold a town in three levels of detail. The layer draws the coarse blocks from afar and swaps them for finer tiles as you zoom in. The tiles and their glTF are written in code.",
  section: 'Geo layers',
  tags: ["Tile3DLayer","data","onTilesetLoad","loadOptions","pickable","ScenegraphLayer"],
  docs: ["repo/docs/api-reference/geo-layers/tile-3d-layer.md","repo/docs/api-reference/core/layer.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
