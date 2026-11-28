// TerrainLayer: tiled meshes as wireframes, with the tile levels in view counted
import { Deck } from '@deck.gl/core';
import type { MapViewState } from '@deck.gl/core';
import { TerrainLayer } from '@deck.gl/geo-layers';
import type { Mount } from '@/types.ts';
import { MAPBOX_DECODER, TERRAIN_CENTER } from '../../shared/geo-layers-art.ts';
import { terrainTileLoadOptions } from '../../shared/tile-loaders.ts';
import { plate } from '../../shared/tile-ui.ts';
import { animate, createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const view: MapViewState = { longitude: TERRAIN_CENTER[0], latitude: TERRAIN_CENTER[1], zoom: 9, pitch: 55, bearing: -15 };
  const note = plate(stage, 'loading tiles ...');
  // Tiles held by the layer (loaded and not yet evicted), by zoom level.
  const levels = new Map<number, number>();
  const show = (): void => {
    const rows = [...levels].filter(([, n]) => n > 0).sort(([a], [b]) => a - b).map(([z, n]) => `z${z}: ${n} tile${n === 1 ? '' : 's'}`);
    note.set(rows.length ? rows.join('\n') : 'loading tiles ...');
  };
  const count = (z: number, by: number): void => {
    levels.set(z, (levels.get(z) ?? 0) + by);
    show();
  };

  const deck = new Deck({
    device: stage.device,
    initialViewState: view,
    controller: !ctx.preview,
    layers: [
      new TerrainLayer({
        id: 'terrain',
        elevationData: 'https://tiles.example/terrain/elevation/{z}/{x}/{y}.png',
        elevationDecoder: MAPBOX_DECODER,
        // Tiles outside the massif are all flat sea level: [west, south, east, north] keeps them out.
        extent: [7.5, 46.05, 8.5, 46.95],
        tileSize: 512,
        minZoom: 6,
        maxZoom: 11,
        // No texture: the mesh is the picture. A smaller error tolerance adds triangles.
        meshMaxError: 40,
        wireframe: true,
        color: [120, 220, 190],
        loadOptions: terrainTileLoadOptions(),
        // The TerrainLayer forwards the TileLayer's tile callbacks.
        onTileLoad: (tile) => count(tile.index.z, 1),
        onTileUnload: (tile) => count(tile.index.z, -1),
      }),
    ],
  });

  // A card has no pointer: it zooms in and out, so tiles of one level give way to the next.
  const stop = ctx.preview ? animate((t) => deck.setProps({ viewState: { ...view, zoom: 9.6 + Math.sin(t * 0.35) * 1.2, bearing: -15 + t * 4 } })) : () => {};
  return () => {
    stop();
    stage.release(deck);
  };
};

export default mount;
