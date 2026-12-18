// animejs showcase: Three Choreography
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Three Choreography',
  summary:
    'Seven hundred and eighty-four tiles in a single InstancedMesh, choreographed by anime.js through its Three.js adapter. They flow between a breathing grid, a sphere, a double helix, a ring tunnel and a skyline on staggered timelines, while fog, lights, material and camera shift tone with them. Hover to shear a ripple through the nearest tiles, drag to orbit.',
  tags: [
    'Three.js adapter',
    'getInstances',
    'createTimeline',
    'animate',
    'stagger',
    'createAnimatable',
    'createTimer',
    'createScope',
  ],
  docs: [
    'pages/animejs-com/documentation/adapters/threejs-adapter.md',
    'pages/animejs-com/documentation/adapters/threejs-adapter/threejs-instanced-and-batched-meshes.md',
    'pages/animejs-com/documentation/adapters/threejs-adapter/threejs-object-property-adapter.md',
    'pages/animejs-com/documentation/adapters/threejs-adapter/materials-and-uniforms.md',
    'pages/animejs-com/documentation/adapters/threejs-adapter/threejs-adapter-common-gotchas.md',
    'pages/animejs-com/documentation/timeline.md',
    'pages/animejs-com/documentation/utilities/stagger.md',
    'pages/animejs-com/documentation/animatable.md',
    'pages/animejs-com/documentation/scope.md',
  ],
  added: '2026-12-18',
});
