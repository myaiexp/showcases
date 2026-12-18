// charming example: ASCII fire
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'ASCII fire',
  summary:
    'The classic fire effect as ASCII art: a grid of heat values where each cell copies the cell below, drifts sideways and cools at random, seeded along the bottom row by Perlin noise. A nested flow (rows as groups, cells as points) draws every hot cell as a random character on a background from d3.interpolateCool, fifteen times a second, through the Rust/WASM terminal rasteriser.',
  section: 'Highlights',
  tags: ['cm.terminal', 'cm.point', 'cm.group', 'stroke cell', 'cm.noise', 'flow.data(fn)', 'cm.clear'],
  docs: ['repo/docs/terminal.md', 'repo/docs/index.md', 'repo/docs/noise.md', 'repo/docs/flow.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
