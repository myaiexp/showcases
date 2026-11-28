// cesium example: Labels and text styles
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Labels and text styles',
  summary:
    'A LabelCollection with FILL, OUTLINE and FILL_AND_OUTLINE styles, backgrounds, padding and translucencyByDistance, plus a label whose text is rewritten each frame.',
  section: 'Primitives and geometry',
  tags: ['LabelCollection', 'Label', 'LabelStyle', 'showBackground', 'translucencyByDistance'],
  docs: [
    'repo/packages/engine/Source/Scene/LabelCollection.js',
    'repo/packages/engine/Source/Scene/Label.js',
    'repo/packages/engine/Source/Scene/LabelStyle.js',
    'repo/packages/core/Source/NearFarScalar.js',
    'repo/packages/engine/Source/Widget/CesiumWidget.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
