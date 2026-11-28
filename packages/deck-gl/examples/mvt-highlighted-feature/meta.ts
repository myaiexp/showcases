// deck-gl example: MVTLayer highlightedFeatureId and uniqueIdProperty
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "MVTLayer highlightedFeatureId and uniqueIdProperty",
  summary:
    "A road that crosses several tiles is several features. These tiles carry no feature id, so uniqueIdProperty names the uid property and highlightedFeatureId lights every piece of the chosen road at once. Click a road to choose it.",
  section: 'Geo layers',
  tags: ["MVTLayer","highlightedFeatureId","uniqueIdProperty","highlightColor","pickable"],
  docs: ["repo/docs/api-reference/geo-layers/mvt-layer.md","repo/docs/api-reference/core/layer.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
