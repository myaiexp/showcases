// charming example: The vec function forms
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "The vec function forms",
  summary:
    "Every vector operation has a function form, such as cm.vecAdd(a, b), that returns a new vector and leaves a and b alone. This tour draws two source vectors and the result of one function at a time, with the call and its value printed: vecAdd, vecSub, vecMult, vecDiv, vecMag, vecNorm, vecClamp, and the scalars vecDist, vecDist2, vecDot, vecCross and vecAngle.",
  section: "Vector",
  tags: ["cm.vecAdd", "cm.vecSub", "cm.vecMult", "cm.vecDiv", "cm.vecMag", "cm.vecNorm", "cm.vecClamp", "cm.vecDist", "cm.vecDist2", "cm.vecAngle", "cm.vecDot", "cm.vecCross"],
  docs: ["repo/docs/vector.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
