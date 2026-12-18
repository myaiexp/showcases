// cesium example: Satellites in orbit
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Satellites in orbit',
  summary:
    'Five circular orbits computed in the Earth-fixed frame and sampled a minute apart, interpolated with Lagrange polynomials, each satellite trailing one orbit of path while the clock runs ten minutes a second.',
  section: 'Highlights',
  tags: ['SampledPositionProperty', 'LagrangePolynomialApproximation', 'setInterpolationOptions', 'PathGraphics', 'PointGraphics', 'LabelGraphics', 'ClockRange.LOOP_STOP'],
  docs: [
    'repo/packages/engine/Source/DataSources/SampledPositionProperty.js',
    'repo/packages/core/Source/LagrangePolynomialApproximation.js',
    'repo/packages/engine/Source/DataSources/PathGraphics.js',
    'repo/packages/engine/Source/DataSources/PointGraphics.js',
    'repo/packages/engine/Source/DataSources/LabelGraphics.js',
    'repo/packages/core/Source/Clock.js',
    'repo/packages/core/Source/JulianDate.js',
    'repo/packages/engine/Source/Scene/Camera.js',
    'repo/packages/engine/Source/Widget/CesiumWidget.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
