// navcat example: Helper toggles
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Helper toggles',
  summary:
    'Each navcat/three helper returns a DebugObject: its object joins the scene and its dispose() frees the geometries. Toggles create the navmesh, links, BV tree and portals helpers on demand and drop them again, so only what is shown costs anything.',
  section: 'navcat/three',
  tags: ['DebugObject', 'dispose', 'createNavMeshHelper', 'createNavMeshLinksHelper', 'createNavMeshBvTreeHelper', 'createNavMeshPortalsHelper'],
  docs: ['repo/README.md', 'repo/three/debug.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
