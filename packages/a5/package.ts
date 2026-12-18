// A5: equal-area pentagonal cells that index the whole globe at 31 resolutions
import { definePackage } from '@/types.ts';

export default definePackage({
  name: 'A5',
  npm: 'a5-js',
  tagline:
    'A geospatial index that divides the whole Earth into pentagonal cells of exactly equal area, at 31 resolutions from 12 cells down to 30 mm², each named by a frozen 64-bit integer.',
  about:
    'A5 turns places into cell IDs and back. Points, lines and polygons are indexed into cells (lonLatToCell, lineStringToCells, polygonToCells), cells turn back into centres and pentagon boundaries, and every cell at a resolution has the same area, so counting points per cell is already a density. Cells form a hierarchy (parents, children, and the spatial supercell and subcell relations), have exactly five edge neighbours (gridDisk, gridDiskVertex, sphericalCap), and follow a space-filling curve that keeps nearby places close in ID. Regions are coverings: compacted sets of mixed-resolution cells ending in a compaction marker that records their resolution, with union, intersect, difference, contains, overlaps, count and area working on them directly. The gallery draws everything on a canvas globe with d3-geo; the cells, IDs and coverings all come from a5-js 1.0.',
  category: 'Data/Viz',
  homepage: 'https://a5geo.org',
  docsUrl: 'https://a5geo.org/docs/',
  repo: 'https://github.com/felixpalmer/a5',
  added: '2026-12-08',
  // The gallery opens on what the index does at full stretch.
  lead: [
    'pentagon-globe',
    'zoom-through-resolutions',
    'great-circle-route',
    'country-coverings',
    'pentagonal-life',
    'equal-area-density',
    'spherical-cap-sonar',
    'ripple-disks',
    'compaction-mosaic',
    'hierarchy-zoom',
    'space-filling-curve',
    'bit-anatomy',
  ],
  // Highlights first, then the docs' table of contents (docs/table-of-contents.json): Quickstart,
  // the API Reference chapters in order, Technical Details, and the Recipes.
  sections: [
    'Highlights',
    'Quickstart',
    'Indexing',
    'Hierarchy',
    'Traversal',
    'Cell Info',
    'Compaction',
    'Coverings',
    'Migration',
    'Technical Details',
    'Recipes',
  ],
});
