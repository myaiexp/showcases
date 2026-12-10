// crashcat example: Debug Renderer: Contacts and Contact Constraints
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Debug Renderer: Contacts and Contact Constraints',
  summary:
    "A heap of crates and balls drawn with contact points (options.contacts) and the solver's contact constraints (options.contactConstraints) switched on and off.",
  section: 'Debug Renderer',
  tags: ['options.contacts.enabled', 'options.contactConstraints.enabled', 'debugRenderer.update'],
  docs: ['repo/README.md', 'repo/docs/debug-renderer.ts', 'repo/three/debug-renderer.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
