// Giro3D: 3D geospatial maps, globes, terrain, point clouds and vector features on three.js
import { definePackage } from '@/types.ts';

export default definePackage({
  name: 'Giro3D',
  npm: '@giro3d/giro3d',
  tagline:
    'A TypeScript framework for 2D and 3D geospatial scenes on three.js and WebGL: tiled maps and globes with unlimited colour layers, terrain, lighting, contour lines, point clouds, 3D features, shapes and measurements.',
  about: [
    'An Instance hosts entities in one coordinate system: Maps and Globes are tiled surfaces fed by image sources through colour, elevation and mask layers; FeatureCollections, PointClouds, Shapes and AxisGrids sit beside them, and plain three.js objects can join the scene.',
    'Giro3D reads OGC services, GeoTIFFs, vector tiles and point cloud formats through OpenLayers and its own sources. Here nothing is downloaded: terrain comes from a height function served by a custom ImageSource (the extension point the API docs describe), imagery is painted on canvases, the world is Natural Earth from world-atlas, and features and points are generated in code.',
  ].join(' '),
  category: 'Graphics',
  homepage: 'https://giro3d.org/',
  docsUrl: 'https://giro3d.org/apidoc/index.html',
  repo: 'https://gitlab.com/giro3d/giro3d',
  added: '2026-12-10',
  credit: {
    text: 'Giro3D contributors: Giro3D website and API documentation (giro3d.org)',
    url: 'https://giro3d.org/apidoc/index.html',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
  },
  // The Highlights open on what Giro3D does best, strongest first.
  lead: [
    'alpine-valley',
    'forest-lidar',
    'blue-planet',
    'topographic-atlas',
    'watchtower-viewshed',
    'city-block-sun',
    'flood-the-valley',
    'sun-and-shadows',
    'tile-lab',
  ],
  // Highlights first, then the API docs' order: the Instance and the getting-started tutorial,
  // Maps and their layers, terrain and shading, map overlays, image sources, vector features,
  // point clouds, shapes, analysis, globes, other entities, camera controls, the inspector.
  sections: [
    'Highlights',
    'Getting Started',
    'Color Layers',
    'Elevation and Terrain',
    'Lighting',
    'Map Overlays',
    'Image Sources',
    'Vector Features',
    'Point Clouds',
    'Shapes and Measurement',
    'Analysis',
    'Globe',
    'Scene and Entities',
    'Camera and Controls',
    'Inspector',
  ],
});
