// navcat: navigation mesh generation and pathfinding in plain JavaScript
import { definePackage } from '@/types.ts';

export default definePackage({
  name: 'navcat',
  npm: 'navcat',
  tagline:
    'Navigation meshes in pure JavaScript: voxelize level geometry into walkable polygons, then find paths, steer crowds, cast rays and link gaps with off-mesh connections.',
  about: [
    'navcat turns 3D triangles into a navigation mesh by the recastnavigation method (rasterize to a heightfield, filter, erode, partition into regions, trace contours, build polygons and a detail mesh), then queries it: A* node paths, string-pulled straight paths, smooth paths, surface moves, raycasts and random points.',
    'navcat/blocks adds one-call solo and tiled generators, a crowd simulation with local avoidance, flood-fill pruning and a chunky triangle mesh; navcat/three turns every debug primitive into a three.js object.',
    'Every level here is built in code from three.js boxes, ramps and pillars, and every navmesh is generated in the page.',
  ].join(' '),
  category: 'Graphics',
  homepage: 'https://navcat.dev',
  docsUrl: 'https://github.com/isaac-mason/navcat#readme',
  repo: 'https://github.com/isaac-mason/navcat',
  added: '2026-12-10',
  // The Highlights open on what navcat does best, strongest first.
  lead: [
    'crowd-plaza',
    'dynamic-obstacles',
    'maze-runner',
    'mud-and-roads',
    'sentry-sight',
    'tower-climb',
    'pipeline-tour',
    'terrain-hikers',
  ],
  // Highlights first, then the README's order: quick start and its options table, querying, crowds,
  // custom pathfinding, generation (presets, the deep dive, post-processing, areas and filters,
  // off-mesh connections), the advanced APIs, external and saved navmeshes, debug utilities, navcat/three.
  sections: [
    'Highlights',
    'Getting Started',
    'Tuning Options',
    'Querying',
    'Crowd Simulation',
    'Custom Pathfinding',
    'Generation Presets',
    'Generation Pipeline',
    'Post-Processing',
    'Areas and Filters',
    'Off-Mesh Connections',
    'Advanced APIs',
    'External and Saved NavMeshes',
    'Debug Utilities',
    'navcat/three',
  ],
});
