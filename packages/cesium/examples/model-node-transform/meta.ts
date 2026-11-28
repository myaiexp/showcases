// cesium example: Moving a model's nodes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Moving a model\'s nodes',
  summary:
    'model.getNode() finds the wings, tail and engines by their glTF names; assigning ModelNode.matrix rocks the wings and swings the tail around its pivot, and ModelNode.show hides the engines.',
  section: 'Models',
  tags: ['Model.getNode', 'ModelNode.matrix', 'ModelNode.show'],
  docs: [
    'repo/packages/engine/Source/Scene/Model/Model.js',
    'repo/packages/engine/Source/Scene/Model/ModelNode.js',
    'repo/packages/core/Source/Matrix4.js',
    'repo/packages/core/Source/Quaternion.js',
    'repo/packages/core/Source/JulianDate.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
