// deck-gl example: MVTLayer getRenderedFeatures
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "MVTLayer getRenderedFeatures",
  summary:
    "getRenderedFeatures() returns the features in the current viewport (the layer must be pickable). With uniqueIdProperty each road appears once however many tiles it crosses. Counted by layer after onViewportLoad and when the view comes to rest; binary: false because binary tiles lose their polygons in the pick.",
  section: 'Geo layers',
  tags: ["MVTLayer","getRenderedFeatures","onViewportLoad","uniqueIdProperty","binary","pickable"],
  docs: ["repo/docs/api-reference/geo-layers/mvt-layer.md","repo/docs/api-reference/geo-layers/tile-layer.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
