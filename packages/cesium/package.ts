// CesiumJS: WebGL 3D globes and maps on a high-precision WGS84 ellipsoid
import { definePackage } from '@/types.ts';

export default definePackage({
  name: 'CesiumJS',
  npm: 'cesium',
  tagline:
    'A WebGL globe engine: imagery and terrain on a precise WGS84 Earth, time-dynamic entities, glTF models, materials, particles and post-processing.',
  about:
    'CesiumJS draws the whole Earth at true scale, with a clock that drives everything time-dynamic: orbits, flight paths, sun position and lighting. Data goes in at two levels, the Entity API (points, labels, polylines, polygons, models, paths, fed by sampled properties or GeoJSON and CZML) and the Primitive API underneath it (batched geometry, Fabric materials, custom GLSL). Every example here runs offline on CesiumJS 1.147: the base layer is the Natural Earth II imagery the library ships for its OfflineGuide, terrain is computed in code through CustomHeightmapTerrainProvider, and models are glTF assembled in the page, so nothing touches Cesium ion. The examples are built from the repo’s Documentation guides and the JSDoc the API reference is generated from; Sandcastle, the official demo gallery, is off limits.',
  category: 'Graphics',
  homepage: 'https://cesium.com/platform/cesiumjs/',
  docsUrl: 'https://cesium.com/learn/cesiumjs/ref-doc/',
  repo: 'https://github.com/CesiumGS/cesium',
  added: '2026-11-28',
  lead: [
    'flight-over-ridges',
    'smoking-volcano',
    'satellite-orbits',
    'city-pulse',
    'extruded-countries',
    'radar-sweep',
    'flight-routes',
    'clouds-at-sunset',
    'night-and-day',
  ],
  // Highlights first. The API reference is one flat class list, so the sections follow the
  // engine's own source areas (Widget, Scene, DataSources, Core) in the order a reader meets them.
  sections: [
    'Highlights',
    'Viewer and widgets',
    'Camera',
    'Imagery',
    'Terrain',
    'Entities',
    'Data sources',
    'Time and animation',
    'Primitives and geometry',
    'Materials',
    'Models',
    'Custom shaders',
    'Scene and lighting',
    'Post-processing',
    'Particles',
    'Clouds',
    'Picking and input',
    'Scene modes',
    'Core math',
  ],
});
