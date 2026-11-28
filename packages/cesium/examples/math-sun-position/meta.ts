// cesium example: Computing the sun's position
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Computing the sun\'s position',
  summary:
    'Simon1994PlanetaryPositions gives the sun in the Earth-centred inertial frame, Transforms.computeTemeToPseudoFixedMatrix turns it with the Earth, and the subsolar point sits at the middle of the sunlit side as the clock runs.',
  section: 'Core math',
  tags: ['Simon1994PlanetaryPositions', 'computeSunPositionInEarthInertialFrame', 'Transforms.computeTemeToPseudoFixedMatrix', 'Ellipsoid.scaleToGeodeticSurface'],
  docs: [
    'repo/packages/engine/Source/Core/Simon1994PlanetaryPositions.js',
    'repo/packages/engine/Source/Core/Transforms.js',
    'repo/packages/core/Source/Matrix3.js',
    'repo/packages/core/Source/Ellipsoid.js',
    'repo/packages/core/Source/JulianDate.js',
    'repo/packages/engine/Source/Widget/CesiumWidget.js',
    'repo/packages/core/Source/ClockRange.js',
    'repo/packages/core/Source/Color.js',
    'repo/packages/engine/Source/Scene/PointPrimitiveCollection.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
