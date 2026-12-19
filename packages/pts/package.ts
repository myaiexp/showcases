// Pts: points, groups and geometry for generative art and interactive sketches on canvas or SVG
import { definePackage } from '@/types.ts';

export default definePackage({
  name: 'Pts',
  npm: 'pts',
  tagline:
    'An Apache-licensed library for generative art and interactive sketches: points and groups of points, geometry ops, noise, Delaunay and Voronoi, flocking, soft-body physics, polygon booleans and beat-timed animation, drawn on canvas or SVG.',
  about:
    'Pts is built on three ideas: a Space is the paper (a canvas or an svg element), a Form is the pencil, and Pts are the ideas you connect. A Pt is a Float32Array with vector maths; a Group is an array of Pts with transforms; static classes (Line, Circle, Triangle, Polygon, Curve, Path) compute intersections, hulls, splines and boolean shapes from them. Generators make point sets (grids, Poisson samples, noise fields, Delaunay meshes, flocks), Color works in nine colour spaces including Oklch, Physics is a small verlet engine, Tempo counts beats instead of milliseconds, and UI hit-tests shapes for buttons and draggers. Every example in this gallery is built from the Pts 1.0.3 guides, its API reference and its source. Cards have no mouse, so a scripted pointer sends real pointer events to each sketch.',
  category: 'Graphics',
  homepage: 'https://ptsjs.org',
  docsUrl: 'https://ptsjs.org/guide/',
  repo: 'https://github.com/williamngan/pts',
  added: '2026-12-08',
  // The gallery opens on what the library does at full stretch.
  lead: [
    'shatter',
    'lamplight',
    'contour-atlas',
    'hanging-mobile',
    'flock-murmuration',
    'voronoi-garden',
    'soft-bodies',
    'noise-flow-field',
    'path-metaballs',
    'growing-packing',
    'line-weave',
    'tempo-choreography',
    'svg-mirror',
    'incircle-sketch',
  ],
  // Highlights first, then the guide chapters in their own order (guide/md, _0100 to _0900),
  // then the API reference modules the guides do not cover, in docs.md's module order.
  sections: [
    'Highlights',
    'Get started',
    'Pt',
    'Group',
    'Op',
    'Space',
    'Typography',
    'Animation',
    'Sound',
    'Image',
    'Color',
    'Create',
    'Num & Shaping',
    'Curve',
    'Path',
    'Physics',
    'SVG',
    'UI',
    'Mat & Vec',
  ],
});
