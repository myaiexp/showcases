// Paper.js: vector graphics scripting on the HTML5 canvas, with a scene graph and path geometry
import { definePackage } from '@/types.ts';

export default definePackage({
  name: 'Paper.js',
  npm: 'paper',
  tagline: 'The Swiss Army Knife of vector graphics scripting: paths, curves, boolean operations and text on the HTML5 canvas.',
  about:
    'Paper.js keeps a scene graph of layers, groups, paths, compound paths, rasters, symbols and text over a canvas, and does the geometry for you: points and vectors, Bézier segments and curves, intersections, boolean operations, offsets and outlines, smoothing and simplifying. Items take colours, gradients and patterns, blend modes, shadows and clip masks; mouse tools and item events handle interaction; onFrame and tweens animate. Version 0.17 adds stroke profiles, live effects, pattern colours, dashing into paths and text laid out in areas and along paths. Projects go out to SVG and JSON and come back.',
  category: 'Graphics',
  homepage: 'http://paperjs.org',
  docsUrl: 'http://paperjs.org/reference/',
  repo: 'https://github.com/paperjs/paper.js',
  added: '2026-11-28',
  // Showcases open the page, the jigsaw first; then the Highlights open on what is new in 0.17:
  // text flow, stroke profiles, offsets.
  lead: [
    'jigsaw-workshop',
    'stained-glass',
    'papercut-snowflake',
    'bezier-studio',
    'guilloche-note',
    'island-atlas',
    'neon-workshop',
    'transit-map',
    'text-around-a-moon',
    'calligraphy-ribbon',
    'boolean-mandala',
    'living-pattern',
    'words-on-a-wave',
    'offset-contours',
    'shattered-dashes',
    'halftone-sunset',
    'pointer-creature',
  ],
  // Highlights first, then the tutorials' chapter order, then reference-only areas (most new in 0.17).
  sections: [
    'Highlights',
    'Getting started',
    'Geometry',
    'Paths',
    'Interaction',
    'Project and items',
    'Images',
    'Animation',
    'Boolean operations',
    'Offsets, outlines and dashes',
    'Stroke profiles',
    'Live effects and drawing',
    'Colors and gradients',
    'Patterns',
    'Text',
    'Curves and locations',
    'Hit testing and item events',
    'Clipping and blending',
    'Matrices and views',
    'SVG and JSON',
  ],
});
