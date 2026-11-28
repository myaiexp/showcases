// cesium example: Rays against the ellipsoid
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Rays against the ellipsoid',
  summary:
    'A satellite fans fourteen Rays around its nadir; IntersectionTests.rayEllipsoid returns the Interval where each one enters the WGS84 Ellipsoid or undefined, and Ray.getPoint turns it into a hit point.',
  section: 'Core math',
  tags: ['IntersectionTests.rayEllipsoid', 'Ray', 'Ray.getPoint', 'Ellipsoid.WGS84', 'Interval'],
  docs: [
    'repo/packages/core/Source/IntersectionTests.js',
    'repo/packages/core/Source/Ray.js',
    'repo/packages/core/Source/Ellipsoid.js',
    'repo/packages/core/Source/Interval.js',
    'repo/packages/core/Source/Quaternion.js',
    'repo/packages/engine/Source/Widget/CesiumWidget.js',
    'repo/packages/core/Source/Color.js',
    'repo/packages/engine/Source/Scene/PointPrimitiveCollection.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
