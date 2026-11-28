// cesium example: Solid and outline geometries
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Solid and outline geometries',
  summary:
    'BoxGeometry, CylinderGeometry and EllipsoidGeometry drawn translucent next to their BoxOutlineGeometry, CylinderOutlineGeometry and EllipsoidOutlineGeometry wireframes.',
  section: 'Primitives and geometry',
  tags: ['BoxGeometry', 'BoxOutlineGeometry', 'CylinderGeometry', 'CylinderOutlineGeometry', 'EllipsoidGeometry', 'EllipsoidOutlineGeometry'],
  docs: [
    'repo/packages/core/Source/BoxGeometry.js',
    'repo/packages/core/Source/BoxOutlineGeometry.js',
    'repo/packages/core/Source/CylinderGeometry.js',
    'repo/packages/core/Source/CylinderOutlineGeometry.js',
    'repo/packages/core/Source/EllipsoidGeometry.js',
    'repo/packages/core/Source/EllipsoidOutlineGeometry.js',
    'repo/packages/engine/Source/Scene/PerInstanceColorAppearance.js',
    'repo/packages/engine/Source/Scene/Primitive.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
