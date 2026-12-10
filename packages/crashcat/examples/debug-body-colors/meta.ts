// crashcat example: Debug Renderer: Body Colour Modes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Debug Renderer: Body Colour Modes',
  summary:
    "Two piles of crates, a ball and a kinematic platform drawn only by the debug renderer, whose body colour mode cycles through INSTANCE, MOTION_TYPE, SLEEPING and ISLAND.",
  section: 'Debug Renderer',
  tags: ['debugRenderer.init', 'debugRenderer.update', 'debugRenderer.BodyColorMode', 'options.bodies.color'],
  docs: ['repo/README.md', 'repo/docs/debug-renderer.ts', 'repo/three/debug-renderer.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
