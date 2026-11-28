// cesium example: Fade material
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Fade material',
  summary:
    'The Fade material drawn on a patch: the fade-in point orbits in texture space while maximumDistance and repeat change how far the colour reaches and whether it wraps.',
  section: 'Materials',
  tags: ['Material.fromType', 'Fade', 'fadeInColor', 'maximumDistance', 'time'],
  docs: [
    'repo/Documentation/FabricGuide/README.md',
    'repo/packages/engine/Source/Scene/Material.js',
    'repo/packages/engine/Source/Scene/EllipsoidSurfaceAppearance.js',
    'repo/packages/engine/Source/Widget/CesiumWidget.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
