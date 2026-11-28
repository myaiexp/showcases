// D3's thirty modules and the d3-* modules each one depends on

/**
 * Read from each module's published package.json in node_modules (d3 7.9.2's dependency
 * versions). The d3 bundle itself depends on all thirty and is left out.
 */
export const modules: [name: string, dependsOn: string[]][] = [
  ['d3-array', []],
  ['d3-axis', []],
  ['d3-brush', ['d3-dispatch', 'd3-drag', 'd3-interpolate', 'd3-selection', 'd3-transition']],
  ['d3-chord', ['d3-path']],
  ['d3-color', []],
  ['d3-contour', ['d3-array']],
  ['d3-delaunay', []],
  ['d3-dispatch', []],
  ['d3-drag', ['d3-dispatch', 'd3-selection']],
  ['d3-dsv', []],
  ['d3-ease', []],
  ['d3-fetch', ['d3-dsv']],
  ['d3-force', ['d3-dispatch', 'd3-quadtree', 'd3-timer']],
  ['d3-format', []],
  ['d3-geo', ['d3-array']],
  ['d3-hierarchy', []],
  ['d3-interpolate', ['d3-color']],
  ['d3-path', []],
  ['d3-polygon', []],
  ['d3-quadtree', []],
  ['d3-random', []],
  ['d3-scale', ['d3-array', 'd3-format', 'd3-interpolate', 'd3-time', 'd3-time-format']],
  ['d3-scale-chromatic', ['d3-color', 'd3-interpolate', 'd3-scale']],
  ['d3-selection', []],
  ['d3-shape', ['d3-path']],
  ['d3-time', ['d3-array']],
  ['d3-time-format', ['d3-time']],
  ['d3-timer', []],
  ['d3-transition', ['d3-color', 'd3-dispatch', 'd3-ease', 'd3-interpolate', 'd3-timer']],
  ['d3-zoom', ['d3-dispatch', 'd3-drag', 'd3-interpolate', 'd3-selection', 'd3-transition']],
];
