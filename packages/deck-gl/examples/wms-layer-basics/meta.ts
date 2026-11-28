// deck-gl example: WMSLayer basics
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "WMSLayer basics",
  summary:
    "The WMSLayer asks a Web Map Service for one image that covers the viewport and asks again when the view settles. layers picks what the server paints, and onMetadataLoad hands over the GetCapabilities answer: here it builds the layer toggles.",
  section: 'Geo layers',
  tags: ["WMSLayer","data","serviceType","layers","onMetadataLoad","loadOptions"],
  docs: ["repo/docs/api-reference/geo-layers/wms-layer.md","repo/docs/api-reference/core/layer.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
