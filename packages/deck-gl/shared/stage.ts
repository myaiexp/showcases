// Shared deck.gl setup: sized box, a GPU device it owns, a release that frees it
import { luma } from '@luma.gl/core';
import type { Device } from '@luma.gl/core';
import { webgl2Adapter } from '@luma.gl/webgl';
import type { MountContext } from '@/types.ts';

/**
 * deck.gl 9.4 traps found while building this gallery, for whoever adds the next example:
 * - Deck.finalize() never frees the WebGL context: luma's device.destroy() is a no-op for
 *   the devices Deck creates (_reuseDevices). Chrome keeps ~16 live contexts and then drops
 *   the oldest, which blanks other cards. So every example renders on `stage.device` (Deck's
 *   documented `device` prop) and cleans up with `stage.release(deck)`, which finalizes and
 *   then loses the context on purpose.
 * - A Deck given `device` draws on that device's canvas and puts tooltips and widgets in
 *   the canvas's parent: `stage.box`, which is position: relative.
 * - Preview cards have no pointer input: pass `controller: !preview` (or false) so a card
 *   never grabs wheel events, and animate the view or the layers on a timer instead.
 * - A view state set from code (`viewState`) is not normalized the way a controller's is:
 *   at a longitude past ±180° the MapView draws nothing. Wrap a drifting longitude with
 *   ((lng + 180) % 360) - 180.
 * - GeoJsonLayer draws circle points with its fill: filled: false hides them.
 * - Billboarded icons and text at a high pitch sink into a ground layer's depth; give the
 *   layer parameters: { depthCompare: 'always' }.
 * - TextLayer builds its glyph atlas once per characterSet / fontFamily / fontSettings: when
 *   a control changes one, give the layer a new id so the atlas is rebuilt.
 * - IconLayer.iconAtlas is typed string | Texture although the docs allow a canvas: pass
 *   canvas.toDataURL().
 * - GeoJsonLayer's prefixed accessors (getIcon, getText) take an untyped feature: annotate
 *   it as Feature<Geometry, Props>.
 * - Layers in an OrbitView or OrthographicView need coordinateSystem: CARTESIAN.
 * - Accessors that read changing state need updateTriggers, or a fresh layer per change.
 * - landLayer() is for world and country scale. At city zoom it is one flat fill that
 *   z-fights with coplanar polygons (they vanish in some frames): leave it out and pass
 *   createStage a land-coloured background instead.
 * - TerrainLayer's loader fetches its worker from unpkg unless loadOptions.terrain.workerUrl
 *   points at the bundled one: spread shared/geo-layers-terrain.ts terrainLoadOptions.
 * - Tiles are ~170-340px wide whatever tileSize says, so a card shows one or two: use
 *   tileSize: 64 in cards. Coarse H3 cells across the antimeridian or a pole wrap the world.
 * - With an array of views, viewState is a map keyed by view id ({left: s, right: s}).
 * - GlobeViewport.project puts far-side points on screen: hide them with an angle test.
 * - Flat ground under a road in a FirstPersonView z-fights: lower the ground slightly.
 * - Mutating a light or effect needs deck.redraw(reason). Rebuilding a shadow-casting
 *   LightingEffect every frame recreates its shadow maps: mutate one and redraw. After
 *   toggling a light's _shadow, effect.setProps(effect.props) re-reads the casters.
 * - data.attributes given a luma Buffer of float colours needs type: 'float32'.
 * - A change to an extension's constructor options (filterSize, fp64, dashMode) needs a new
 *   layer id. CollisionFilterExtension tests the anchor pixel: a label whose anchor falls
 *   outside its own glyphs is always hidden.
 * - TimelineWidget with autoPlay: true calls onTimeChange inside the Deck constructor, so a
 *   callback that uses `deck` overflows the stack: leave autoPlay off, call play() after.
 * - Widgets move the camera through onViewStateChange: a card that drifts the view needs a
 *   controlled viewState that onViewStateChange also stores. Button widgets can be pressed
 *   from code with .click().
 * - ScaleWidget draws black text and lines whatever the theme: give it a light plate.
 * - A PostProcessEffect is bound to one shader module: swapping the effect needs a new one.
 *   Effect centres are 0..1, y from the bottom for swirl/bulgePinch, from the top for magnify.
 * - Custom layers: an attribute update() gets endRow = Infinity on a full invalidate, so
 *   clamp it. Extension hooks run with `this` = the layer: declare `this: Layer` in TS.
 * - widget.setProps does not move a widget: pass a new widget with the same id through
 *   deck.setProps({widgets}).
 * - MapboxOverlay on MapLibre 6 throws every frame: use @deck.gl/maplibre's MapLibreOverlay.
 *   An overlaid (interleaved: false) overlay's own context is freed by releaseMap in
 *   shared/base-maps.ts; an interleaved one shares the map's.
 * - ScenegraphLayer: a .gltf data URL with an embedded buffer fails ("Could not determine
 *   vertex count"); pass a .glb data URL or a glTF parsed with GLTFLoader. _animations needs
 *   _animate: true on the Deck. SimpleMeshLayer mesh attributes are {size, value} objects.
 * - JSONConverter.convert() caches by input: pass a fresh object or string to reconvert.
 * - getTooltip hides with null, not undefined.
 * - dataComparator, dataTransform and _dataDiff are typed generically: take unknown and
 *   narrow inside. onDataLoad does not fire per batch of an async-iterable `data`.
 * - A card can drive real picking without a pointer: deck.pickObject at a
 *   viewport.project() point. getViewports() is empty until the first render.
 * - Aggregation bins are sized in metres (pixels for ScreenGridLayer): a card at a lower
 *   zoom needs bigger bins, and ContourLayer thresholds scale with cell area.
 * - HexagonLayer/GridLayer fall back to CPU (with a warning) when a getColorValue,
 *   getElevationValue or custom aggregator is set: pass gpuAggregation: false.
 * - A standalone Attribute (outside a layer) needs noAlloc: true plus setData(), and
 *   delete() on cleanup.
 * - MVTLayer, tiled TerrainLayer, Tile3DLayer and WMSLayer load through the pretend server in
 *   shared/tile-server.ts (tiles.example, bytes made in code): give them `loadOptions:
 *   tileLoadOptions()` (shared/tile-loaders.ts; mvtLoadOptions() and terrainTileLoadOptions()
 *   add the bundled loader worker, which would otherwise come from unpkg). The function goes
 *   in twice, top-level `fetch` and `core.fetch`: a layer's default fetch prop rewrites
 *   core.fetch to { signal } on every abortable request (tiles), and a WMS data source reads
 *   only core.fetch. A request to any other host is refused, and a stray one shows in the
 *   console as ERR_NAME_NOT_RESOLVED.
 * - MVTLayer: getRenderedFeatures() is a pick, so the layer must be pickable, and with the
 *   default binary: true it returns almost no polygons (lines and points are fine): use
 *   binary: false. highlightedFeatureId matches every layer, so ids must be unique across
 *   layers; tiles without feature ids need uniqueIdProperty.
 * - TerrainLayer sets its own onViewportLoad on the inner TileLayer: count tiles with
 *   onTileLoad / onTileUnload. A flat tile is wasted work: set `extent` to the data's bounds.
 * - WMSLayer waits 500 ms after the last viewport change before asking for an image, so a view
 *   that drifts every frame never gets one: a card steps the view (and the layers) on a timer.
 *   Only the 'wms' service type exists in 9.4 (the docs' 'template' is not implemented). The
 *   image arrives in the viewport's bounds, so layers paint on a transparent background.
 * - Tile3DLayer: a tile's `transform` maps its local east-north-up metres to ECEF, glTF is
 *   Y-up (x east, y up, -z north) and the loader rotates it, bounding volumes are boxes in
 *   local metres. A pnts tile's POSITION reaches getPointColor as a bare Float32Array
 *   (info.data.attributes.POSITION), and colours in the tile win over getPointColor.
 */

/** Stage heights: a gallery card is 200px; the full view gets room to explore. */
export const PREVIEW_HEIGHT = 200;
export const FULL_HEIGHT = 460;

export interface StageOptions {
  /** Height in the full view, in CSS pixels. */
  height?: number;
  /** Height in a preview card; 200 fills the card. */
  previewHeight?: number;
  /** Where the box goes; defaults to the mount element. */
  parent?: HTMLElement;
  /** Background behind the canvas. Default: the dark map ocean. */
  background?: string;
}

export interface Stage {
  /** Full-width, position: relative box holding the canvas, tooltips and widgets. */
  box: HTMLDivElement;
  canvas: HTMLCanvasElement;
  /** WebGL2 device on `canvas`. Pass it to `new Deck({device})`. */
  device: Device;
  preview: boolean;
  /** Finalizes the decks (if given), frees the WebGL context and removes the box. */
  release(...decks: ({ finalize(): void } | null | undefined)[]): void;
}

/** Ocean colour of the shared basemap, also the default stage background. */
export const OCEAN = '#0b1622';

/**
 * Builds the box and canvas and creates the device. Resolves after the device exists;
 * rejects with an AbortError (and frees the device) if the card unmounts meanwhile.
 */
export async function createStage(el: HTMLElement, ctx: MountContext, opts: StageOptions = {}): Promise<Stage> {
  const { preview, signal } = ctx;
  const box = document.createElement('div');
  box.style.position = 'relative';
  box.style.width = '100%';
  box.style.height = `${preview ? (opts.previewHeight ?? PREVIEW_HEIGHT) : (opts.height ?? FULL_HEIGHT)}px`;
  box.style.borderRadius = preview ? '0' : '8px';
  box.style.overflow = 'hidden';
  box.style.background = opts.background ?? OCEAN;
  box.style.flex = 'none';
  const canvas = document.createElement('canvas');
  canvas.style.position = 'absolute';
  canvas.style.inset = '0';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  box.append(canvas);
  (opts.parent ?? el).append(box);

  const device = await luma.createDevice({
    type: 'webgl',
    adapters: [webgl2Adapter],
    // A card is small and short-lived: 1x pixels keep six of them cheap.
    createCanvasContext: { canvas, useDevicePixels: preview ? 1 : true, autoResize: true },
  });

  let released = false;
  const release: Stage['release'] = (...decks) => {
    if (released) return;
    released = true;
    for (const deck of decks) deck?.finalize();
    device.loseDevice();
    box.remove();
  };
  if (signal.aborted) {
    release();
    throw new DOMException('unmounted while the device was being created', 'AbortError');
  }
  return { box, canvas, device, preview, release };
}

/**
 * Runs `tick(t)` every animation frame with t in seconds since the start; returns a stop
 * function. For previews that move the camera or a layer prop on their own.
 */
export function animate(tick: (t: number) => void): () => void {
  let raf = 0;
  const start = performance.now();
  const frame = (now: number): void => {
    // A frame can have begun before this call; examples index by floor(t / n), so t starts at 0.
    tick(Math.max(0, now - start) / 1000);
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(raf);
}
