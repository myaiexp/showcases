// d3 example: Cubehelix and its gamma
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Cubehelix and its gamma",
  summary: "interpolateCubehelix goes round the cubehelix colour helix so lightness grows or falls monotonically; interpolateCubehelixLong takes the long way, and interpolateCubehelix.gamma(γ) biases the ramp toward the end colour. Dark-to-light ramps for the default and for custom endpoints, with a gamma slider.",
  section: "d3-interpolate",
  tags: ["interpolateCubehelix","interpolateCubehelixLong","interpolateCubehelix.gamma","interpolateCubehelixDefault"],
  docs: ["repo/docs/d3-interpolate/color.md","repo/docs/d3-scale-chromatic/sequential.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
