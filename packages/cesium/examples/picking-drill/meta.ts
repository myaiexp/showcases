// cesium example: Drill picking
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Drill picking',
  summary:
    'scene.pick reports the top object under a point; scene.drillPick(position, limit) lists every billboard stacked there, front to back, with the limit as a slider.',
  section: 'Picking and input',
  tags: ['Scene.drillPick', 'Scene.pick', 'Billboard.id', 'ScreenSpaceEventHandler'],
  docs: [
    'repo/packages/engine/Source/Scene/Scene.js',
    'repo/packages/engine/Source/Scene/BillboardCollection.js',
    'repo/packages/engine/Source/Scene/Billboard.js',
    'repo/packages/engine/Source/Core/ScreenSpaceEventHandler.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
