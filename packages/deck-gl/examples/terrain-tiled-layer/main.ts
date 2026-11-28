// TerrainLayer: URL templates for elevation and texture tiles, one mesh per tile
import { Deck } from '@deck.gl/core';
import type { MapViewState } from '@deck.gl/core';
import { TerrainLayer } from '@deck.gl/geo-layers';
import type { Mount } from '@/types.ts';
import { MAPBOX_DECODER, TERRAIN_CENTER } from '../../shared/geo-layers-art.ts';
import { terrainTileLoadOptions } from '../../shared/tile-loaders.ts';
import { animate, createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const view: MapViewState = { longitude: TERRAIN_CENTER[0] - 0.05, latitude: TERRAIN_CENTER[1] - 0.1, zoom: ctx.preview ? 9 : 9.6, pitch: 62, bearing: 25 };

  const deck = new Deck({
    device: stage.device,
    initialViewState: view,
    controller: !ctx.preview,
    layers: [
      new TerrainLayer({
        id: 'terrain',
        // {x}, {y} and {z} make it a TileLayer of meshes. The tiles are PNGs painted by the
        // pretend server (shared/tile-server.ts) and reached through loadOptions.
        elevationData: 'https://tiles.example/terrain/elevation/{z}/{x}/{y}.png',
        texture: 'https://tiles.example/terrain/surface/{z}/{x}/{y}.png',
        // Mapbox's terrain encoding: height = -10000 + (R * 256 * 256 + G * 256 + B) * 0.1
        elevationDecoder: MAPBOX_DECODER,
        // Tiles outside the massif are all flat sea level: [west, south, east, north] keeps them out.
        extent: [7.5, 46.05, 8.5, 46.95],
        tileSize: 512,
        minZoom: 6,
        maxZoom: 11,
        meshMaxError: 6,
        loadOptions: terrainTileLoadOptions(),
      }),
    ],
  });

  const stop = ctx.preview ? animate((t) => deck.setProps({ viewState: { ...view, bearing: 25 + t * 7 } })) : () => {};
  return () => {
    stop();
    stage.release(deck);
  };
};

export default mount;
