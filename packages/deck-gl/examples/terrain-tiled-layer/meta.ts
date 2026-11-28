// deck-gl example: TerrainLayer from tiles
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "TerrainLayer from tiles",
  summary:
    "Put {x}, {y} and {z} in elevationData and texture and the TerrainLayer becomes a TileLayer of meshes: each tile's height PNG (Mapbox encoding) becomes a mesh, its texture PNG drapes over it. Zoom in and finer tiles replace coarse ones.",
  section: 'Geo layers',
  tags: ["TerrainLayer","elevationData","texture","elevationDecoder","meshMaxError","tileSize","extent","maxZoom","loadOptions"],
  docs: ["repo/docs/api-reference/geo-layers/terrain-layer.md","repo/docs/api-reference/geo-layers/tile-layer.md","repo/docs/api-reference/core/layer.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
