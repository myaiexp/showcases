// Load options that send a tiled layer's requests to the pretend tile server
// The loaders' workers come from the app, not from unpkg (a card must never leave the page).
import mvtWorkerUrl from '@loaders.gl/mvt/mvt-worker.js?url';
import terrainWorkerUrl from '@loaders.gl/terrain/terrain-worker.js?url';
import { tileLoadOptions } from './tile-server.ts';

/** For MVTLayer: the pretend server plus the bundled MVT worker (`loadOptions.mvt.workerUrl`). */
export function mvtLoadOptions(): ReturnType<typeof tileLoadOptions> & { mvt: { workerUrl: string } } {
  return { ...tileLoadOptions(), mvt: { workerUrl: mvtWorkerUrl } };
}

/** For a tiled TerrainLayer: the pretend server plus the bundled terrain worker. */
export function terrainTileLoadOptions(): ReturnType<typeof tileLoadOptions> & { terrain: { workerUrl: string } } {
  return { ...tileLoadOptions(), terrain: { workerUrl: terrainWorkerUrl } };
}

export { tileLoadOptions };
