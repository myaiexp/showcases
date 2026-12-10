// crashcat example: Slider Constraint: Soft Limits
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Slider Constraint: Soft Limits',
  summary:
    "Two weights fall along vertical sliders onto the same lower limit; the left one hits a hard stop, the right one a soft limit spring that gives and bounces back.",
  section: 'Constraints',
  tags: ['sliderConstraint.create', 'limitsSpringSettings', 'limitsMin', 'limitsMax', 'SpringMode'],
  docs: ['repo/README.md', 'repo/docs/constraints.ts', 'repo/src/constraints/slider-constraint.ts', 'repo/src/constraints/constraint-part/spring-settings.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
