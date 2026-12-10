// navcat example: Animating off-mesh jumps
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Animating off-mesh jumps',
  summary:
    'Five islands joined by off-mesh connections. Agents are created with autoTraverseOffMeshConnections false, so on reaching a connection they enter the OFFMESH state; the example plays its own jump arc from agent.offMeshAnimation and calls completeOffMeshConnection on landing.',
  section: 'Crowd Simulation',
  tags: ['autoTraverseOffMeshConnections', 'offMeshAnimation', 'completeOffMeshConnection', 'addOffMeshConnection', 'AgentState'],
  docs: ['repo/blocks/agents/crowd.ts', 'repo/README.md', 'repo/three/debug.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
