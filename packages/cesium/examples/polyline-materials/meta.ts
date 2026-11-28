// cesium example: Polyline materials
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Polyline materials',
  summary:
    'PolylineGlow, PolylineArrow, PolylineDash and PolylineOutline on four lines of one PolylineCollection, with glowPower, dashLength and outlineWidth animated.',
  section: 'Materials',
  tags: ['Material.fromType', 'PolylineGlow', 'PolylineArrow', 'PolylineDash', 'PolylineOutline'],
  docs: [
    'repo/Documentation/FabricGuide/README.md',
    'repo/packages/engine/Source/Scene/Material.js',
    'repo/packages/engine/Source/Scene/PolylineCollection.js',
    'repo/packages/engine/Source/Scene/Polyline.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
