// deck-gl example: WMSLayer getFeatureInfoText
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "WMSLayer getFeatureInfoText",
  summary:
    "getFeatureInfoText(x, y) sends a GetFeatureInfo request for a pixel of the image the layer last drew and resolves to the service's text. Click the map to ask; a card asks about a few pixels in turn.",
  section: 'Geo layers',
  tags: ["WMSLayer","getFeatureInfoText","layers","loadOptions","pickable"],
  docs: ["repo/docs/api-reference/geo-layers/wms-layer.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
