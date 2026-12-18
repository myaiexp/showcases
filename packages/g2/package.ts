// AntV G2: grammar-of-graphics charts built from marks, encodings, transforms and scales
import { definePackage } from '@/types.ts';

export default definePackage({
  name: 'AntV G2',
  npm: '@antv/g2',
  tagline:
    'A grammar of graphics for the web: charts composed from marks, encodings, transforms, scales and coordinates, drawn on canvas.',
  about:
    'A G2 chart is one specification: data, the marks that draw it (interval, line, point, area, cell, link…), how each data field maps to a visual channel, the transforms that stack, group or bin it, the scales and coordinate system that place it, and the interactions and animations on top. Every example here runs on G2 5.4.8 in its classicDark theme and writes its whole `chart.options({...})` spec in its own main.ts. Data comes from the G2 repository’s test datasets, the same files the docs load from their CDN, so nothing is fetched. The official site also hosts a gallery of demos; it is off limits here, so these examples are built from the documentation pages alone.',
  category: 'Data/Viz',
  homepage: 'https://g2.antv.antgroup.com/',
  docsUrl: 'https://g2.antv.antgroup.com/en/manual/introduction/what-is-g2',
  repo: 'https://github.com/antvis/G2',
  added: '2026-11-28',
  // Highlights first, then the Chart Gallery nav, then the manual's sidebar order
  // (site/.dumirc.ts), with its loose Core Concepts pages gathered in one section. The 3D
  // chapter is left out: under the VPS's software WebGL its marks rendered wrongly, unverifiable.
  sections: [
    'Highlights',
    'Chart Gallery',
    'Core Concepts',
    'Mark',
    'Data',
    'Scale',
    'Transform',
    'Coordinate',
    'Animate',
    'Interaction',
    'Composition',
    'Theme',
    'Chart Component',
    'Graph',
    'Geo',
    'Plugin',
    'Extra Topics',
  ],
});
