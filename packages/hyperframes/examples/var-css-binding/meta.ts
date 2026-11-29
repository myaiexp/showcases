// hyperframes example: Variables as CSS custom properties
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Variables as CSS custom properties",
  summary:
    "A color and two numbers are declared as variables and used only in CSS: var(--accent) for the gradient and glow, calc(var(--radius) * 1px) for the corners and calc(var(--tilt) * 1deg) for the rotation. Pick another set of values in the full view and the card restyles without a line of script.",
  section: "Variables",
  tags: ["var(--id)", "data-composition-variables", "color variable", "number variable", "calc()"],
  docs: ["repo/docs/concepts/variables.mdx"],
  provenance: 'pure',
  added: '2026-11-29',
});
