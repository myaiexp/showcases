// cesium example: Steering a model with its matrix
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Steering a model with its matrix',
  summary:
    'Model.fromGltfAsync loads the airliner; Transforms.headingPitchRollToFixedFrame writes its modelMatrix every frame so it flies a banked circle.',
  section: 'Models',
  tags: ['Model.fromGltfAsync', 'Model.modelMatrix', 'HeadingPitchRoll', 'Transforms.headingPitchRollToFixedFrame'],
  docs: [
    'repo/packages/engine/Source/Scene/Model/Model.js',
    'repo/packages/core/Source/HeadingPitchRoll.js',
    'repo/packages/engine/Source/Core/Transforms.js',
    'repo/packages/core/Source/JulianDate.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
