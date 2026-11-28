// cesium example: Sampled interpolation
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Sampled interpolation",
  summary:
    "The same five position samples played back with linear, Lagrange and Hermite interpolation.",
  section: "Time and animation",
  tags: ["SampledPositionProperty","setInterpolationOptions","LinearApproximation","LagrangePolynomialApproximation","HermitePolynomialApproximation"],
  docs: [
    "repo/packages/engine/Source/DataSources/SampledPositionProperty.js",
    "repo/packages/engine/Source/DataSources/SampledProperty.js",
    "repo/packages/core/Source/LinearApproximation.js",
    "repo/packages/core/Source/LagrangePolynomialApproximation.js",
    "repo/packages/core/Source/HermitePolynomialApproximation.js",
    "repo/packages/engine/Source/Widget/CesiumWidget.js",
    "repo/packages/core/Source/ClockRange.js",
    "repo/packages/core/Source/Color.js",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
