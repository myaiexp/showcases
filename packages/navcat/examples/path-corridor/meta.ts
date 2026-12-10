// navcat example: Path corridor
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Path corridor',
  summary:
    'One agent crossing a maze keeps a path corridor, the polygons from its feet to its target. They are lit blue to red and the corridor shrinks as it walks and is patched when it optimises its path.',
  section: 'Crowd Simulation',
  tags: ['agent.corridor', 'pathCorridor', 'OPTIMIZE_VIS', 'createNavMeshPolyHelper'],
  docs: ['repo/blocks/agents/path-corridor.ts', 'repo/blocks/agents/crowd.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
