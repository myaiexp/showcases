// crashcat example: Debug Renderer: Constraints, Limits and Size
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Debug Renderer: Constraints, Limits and Size',
  summary:
    "A hinge with angle limits, a slider with position limits and a cone constraint, drawn by the debug renderer's constraint overlay; toggles control drawLimits and a slider sets the marker size.",
  section: 'Debug Renderer',
  tags: ['options.constraints.enabled', 'options.constraints.drawLimits', 'options.constraints.size', 'hingeConstraint.create', 'sliderConstraint.create', 'coneConstraint.create'],
  docs: ['repo/README.md', 'repo/docs/debug-renderer.ts', 'repo/three/debug-renderer.ts', 'repo/src/constraints/hinge-constraint.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
