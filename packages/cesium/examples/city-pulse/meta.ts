// cesium example: A city pulsing with light
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A city pulsing with light',
  summary:
    'Hundreds of box towers batched into one Primitive, each an instance with its own id; a wave rewrites their per-instance colour every frame and the built-in bloom stage turns the bright ones into glow.',
  section: 'Highlights',
  tags: ['Primitive', 'GeometryInstance', 'BoxGeometry.fromDimensions', 'getGeometryInstanceAttributes', 'ColorGeometryInstanceAttribute', 'PerInstanceColorAppearance', 'PostProcessStageCollection.bloom'],
  docs: [
    'repo/packages/engine/Source/Scene/Primitive.js',
    'repo/packages/core/Source/GeometryInstance.js',
    'repo/packages/core/Source/BoxGeometry.js',
    'repo/packages/core/Source/ColorGeometryInstanceAttribute.js',
    'repo/packages/engine/Source/Scene/PerInstanceColorAppearance.js',
    'repo/packages/engine/Source/Scene/PostProcessStageCollection.js',
    'repo/packages/engine/Source/Scene/PostProcessStageLibrary.js',
    'repo/packages/engine/Source/Core/Transforms.js',
    'repo/packages/core/Source/HeadingPitchRange.js',
    'repo/packages/core/Source/JulianDate.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
