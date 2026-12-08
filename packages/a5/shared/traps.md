# a5-js traps

What surprised you while building this gallery: docs claims that are wrong for the
installed version, page-wide state, cleanup the library does not do. One entry each,
newest last, with the version it applies to.

- **a5-js brands its coordinates** (1.0.0). `LonLat` is `[Degrees, Degrees] & {__brand}` and
  is not exported, so a plain `[2.35, 48.85]` fails to type-check where A5 takes a coordinate.
  Build them with `ll(lon, lat)` / `lls([[…], […]])` from `shared/world.ts` (or `shared/map.ts`),
  or take them from `city()`, `countryPolygons()` and the map's `onClick`. Drawing (`map.cell`,
  `map.line`, …) takes plain tuples as well.
- **A5 rings wind counter-clockwise** (1.0.0), GeoJSON style. d3-geo reads the inside of a
  spherical polygon as the right of travel, so a raw `cellToBoundary` ring fills the whole globe
  except the cell. `map.cell` / `map.cells` reverse it; pass rings to `map.shape` only for
  world-atlas geometry, which is already clockwise.
- **Coverings end in a compaction marker** (1.0.0). `gridDisk`, `gridDiskVertex`,
  `sphericalCap`, `polygonToCells`, `cellToSubcells`, `compact` and the set operations return
  compacted cells plus a marker (`0xf0RR000000000040`). `length` is not the cell count (use
  `count`), and iterating one hands the marker and mixed-resolution parents to cell functions.
  `uncompact()` before listing or drawing; `test/a5-offline.test.ts` fails a spread, `for…of`
  or `new Set(` straight over one of those calls.
- **Resolution mismatches throw** (1.0.0). `contains`, `union`, `intersect`, `difference` and
  `overlaps` throw `Cannot test/combine cells at resolution X with … Y` when the two sides
  differ; index a point at the covering's resolution (`coveringResolution`) before `contains`.
- **deck.gl shares this a5-js** (1.0.0). `@deck.gl/geo-layers` 9.4 asks for `a5-js ^0.10`; the
  root `pnpm.overrides` forces 1.0.0 on it, as the upgrade guide says, so its A5Layer decodes
  v1 IDs. Bumping a5-js means bumping that override with it.
- **cellToBoundary at resolution 0 and 1 has hundreds of points** (1.0.0): `segments: 'auto'`
  curves the edges (321 points for a resolution-0 cell). `segments: 1` gives the bare pentagon.
- **`u64ToHex` does not zero-pad** (1.0.0): `u64ToHex(5n)` is `'5'`, so a cell whose top hex digit
  is 0 prints short. The recipe's DuckDB `printf('%016x')` pads; in JS add `.padStart(16, '0')`
  when the text is shown or stored as fixed width. `hexToU64` of empty or non-hex text throws
  BigInt's own SyntaxError, not an A5 error.
- **Any odd 64-bit value is a resolution-30 cell** (1.0.0): the `...1` pattern of the virtual
  66-bit layout makes every odd value valid, so random values pass `isValidCell` about half the
  time. Points in quintants 42–59 come back at resolution 29 from `lonLatToCell(p, 30)`.
- **d3-geo drops shapes under about 6 m** (d3-geo 3): cells finer than resolution ~18 vanish from
  the globe even when zoomed in, so examples at those resolutions draw on a flat local scale.
