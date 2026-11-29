// charming example: Friction from norm and mult
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Friction from norm and mult",
  summary:
    "Friction opposes motion, so its direction is the velocity reversed and its strength is a coefficient: vecMult(vecNorm(velocity), -mu). Five blocks start with the same push on lanes with different coefficients, and each one's stopping point shows its mu. The function forms return new vectors, so the velocity is untouched until add.",
  section: "Vector",
  tags: ["cm.vecNorm", "cm.vecMult", "vec.mag", "vec.set", "friction"],
  docs: ["repo/docs/vector.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
