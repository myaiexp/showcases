// deck-gl example: Tile3DLayer point clouds
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Tile3DLayer point clouds",
  summary:
    "A tileset of pnts tiles that add points as you zoom in (refine ADD). The tiles hold positions only, so getPointColor colours every point by its height and pointSize sets its radius.",
  section: 'Geo layers',
  tags: ["Tile3DLayer","pointSize","getPointColor","onTilesetLoad","loadOptions"],
  docs: ["repo/docs/api-reference/geo-layers/tile-3d-layer.md","repo/docs/api-reference/layers/point-cloud-layer.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
