// cesium example: Tinting a model
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Tinting a model',
  summary:
    'Three airliners with the same tint but a different ColorBlendMode: HIGHLIGHT multiplies, REPLACE paints over, MIX blends by colorBlendAmount.',
  section: 'Models',
  tags: ['Model.color', 'ColorBlendMode', 'colorBlendAmount'],
  docs: [
    'repo/packages/engine/Source/Scene/Model/Model.js',
    'repo/packages/engine/Source/Scene/ColorBlendMode.js',
    'repo/packages/core/Source/Color.js',
    'repo/packages/core/Source/JulianDate.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
