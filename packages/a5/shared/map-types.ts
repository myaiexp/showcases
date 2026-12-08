// Types for the shared canvas map: options, styles and the map's methods
import type { GeoPath, GeoPermissibleObjects, GeoProjection } from 'd3-geo';
import type { Geometry } from 'geojson';
import type { LonLat } from './world.ts';

/** Any `[lon, lat]` pair: drawing takes plain tuples as well as A5's branded LonLat. */
export type Pt = readonly [number, number];


export interface MapOptions {
  /** 'globe' (default): orthographic, zoomable to any ground width. 'world': the whole Earth, flat. */
  view?: 'globe' | 'world';
  /** Globe: the point facing the viewer (default [10, 25]). */
  center?: Pt;
  /** Globe: ground width shown across the canvas, km (default: the whole globe fits). */
  km?: number;
  /** Draw land and borders (default true). */
  land?: boolean;
  /** Draw a 10° graticule (default false). */
  graticule?: boolean;
  /** Full view, globe: dragging turns the globe (default true). */
  drag?: boolean;
}

export interface Style {
  fill?: string;
  stroke?: string;
  /** Stroke width in CSS px (default 1). */
  width?: number;
  /** Line dash in CSS px. */
  dash?: number[];
}

export interface GeoMap {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  projection: GeoProjection;
  /** d3 path generator bound to the canvas, for GeoJSON the helpers below don't cover. */
  path: GeoPath<unknown, GeoPermissibleObjects>;
  width: number;
  height: number;
  /** Sets what is drawn above the background on every redraw. */
  render(fn: () => void): void;
  redraw(): void;
  /** Globe: turns to face `center` and, given `km`, zooms to that ground width. Redraws. */
  view(center: Pt, km?: number): void;
  /** Globe: frames a geometry or a set of points, with some margin. Redraws. */
  fit(target: Geometry | readonly Pt[], margin?: number): void;
  /** The point facing the viewer, and the ground width shown in km. */
  readonly center: LonLat;
  readonly km: number;
  /** Draws one A5 cell from its `cellToBoundary` ring. */
  cell(ring: readonly Pt[], style: Style): void;
  /** Draws many cells as one path with one style: much faster than `cell` in a loop. */
  cells(rings: readonly (readonly Pt[])[], style: Style): void;
  /** Draws a polyline whose segments are great-circle arcs. */
  line(points: readonly Pt[], style: Style): void;
  /** Draws any GeoJSON geometry with d3's (clockwise) winding, such as a country from world.ts. */
  shape(geometry: Geometry, style: Style): void;
  dot(at: Pt, radius: number, fill: string, stroke?: string): void;
  label(at: Pt, text: string, opts?: { color?: string; size?: number; dx?: number; dy?: number; align?: CanvasTextAlign }): void;
  /** Screen position of a point, or null when it is on the far side of the globe or off the map. */
  project(at: Pt): [number, number] | null;
  /** Full view only: called with the clicked point (never after a drag). */
  onClick(fn: (at: LonLat) => void): void;
  /** Full view only: called with the point under the pointer, or null when it leaves. */
  onMove(fn: (at: LonLat | null) => void): void;
}
