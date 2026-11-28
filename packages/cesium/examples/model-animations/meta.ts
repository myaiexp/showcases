// cesium example: Running glTF animations
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Running glTF animations',
  summary:
    'model.activeAnimations starts the turbine\'s rotor-spin animation with ModelAnimationLoop.REPEAT; a slider re-adds it with another multiplier, even a negative one, and buttons stop it or start every animation.',
  section: 'Models',
  tags: ['Model.activeAnimations', 'ModelAnimationCollection', 'ModelAnimationLoop', 'multiplier'],
  docs: [
    'repo/packages/engine/Source/Scene/Model/Model.js',
    'repo/packages/engine/Source/Scene/Model/ModelAnimationCollection.js',
    'repo/packages/engine/Source/Scene/Model/ModelAnimation.js',
    'repo/packages/engine/Source/Scene/ModelAnimationLoop.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
