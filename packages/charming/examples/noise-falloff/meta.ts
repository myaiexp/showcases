// charming example: Noise falloff and the range it can exceed
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Noise falloff and the range it can exceed",
  summary:
    "falloff is how much each octave counts compared with the one before. At the default 0.5 values stay inside the lo to hi range, but the octaves are not normalised, so a falloff above 0.5 can push the curve past hi. The curve is drawn between guide lines at lo and hi, and the parts that escape are coloured.",
  section: "Noise",
  tags: ["cm.noise", "falloff", "octaves", "lo", "hi"],
  docs: ["repo/docs/noise.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
