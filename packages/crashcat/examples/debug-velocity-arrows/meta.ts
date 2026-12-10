// crashcat example: Debug Renderer: Velocity Arrows
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Debug Renderer: Velocity Arrows',
  summary:
    "Tumbling bodies drawn by the debug renderer with linear and angular velocity arrows; toggles turn each kind on and off (in a card both cycle on their own).",
  section: 'Debug Renderer',
  tags: ['options.bodies.showLinearVelocity', 'options.bodies.showAngularVelocity', 'options.bodies.wireframe'],
  docs: ['repo/README.md', 'repo/docs/debug-renderer.ts', 'repo/three/debug-renderer.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
