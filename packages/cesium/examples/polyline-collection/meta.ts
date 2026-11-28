// cesium example: Polyline collections
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Polyline collections',
  summary:
    'A PolylineCollection of arcs between world cities whose positions are rewritten every frame so each grows from one end and drains from the other; Material.fromType(\'Color\') per line.',
  section: 'Primitives and geometry',
  tags: ['PolylineCollection', 'Polyline', 'Material.fromType', 'positions', 'width'],
  docs: [
    'repo/packages/engine/Source/Scene/PolylineCollection.js',
    'repo/packages/engine/Source/Scene/Polyline.js',
    'repo/packages/engine/Source/Scene/Material.js',
    'repo/packages/core/Source/Ellipsoid.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
