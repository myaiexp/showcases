// loader.preload with a map given inline, then level.load: the Tiled pipeline with no files
import { Application, level, loader, type TileMap } from 'melonjs';
import { paintTileset, roomMap } from '../../shared/tiles-dungeon.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#12151f' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#12151f');

  // The map's tileset names its image "tiles.png"; the loader keeps images by base name,
  // so an image asset called "tiles" is found. A data URI stands in for the file.
  await loader.preload(
    [
      { name: 'tiles', type: 'image', src: paintTileset().toDataURL() },
      // type "tmx" with data: the parsed Tiled JSON object, not an XML string.
      { name: 'room', type: 'tmx', data: roomMap() },
    ],
    undefined,
    false, // stay on this stage: no loading screen
  );

  // The load is deferred while the loop runs; async: true makes the promise real.
  await level.load('room', { container: app.world, async: true });

  const map = level.getCurrentLevel() as TileMap;
  const board = app.world.getChildByName('ground')[0];
  stage.caption(`${map.cols}x${map.rows} tiles of ${map.tilewidth}px, layers: ${map.layers.length}, renderMode: ${(board as { renderMode?: string }).renderMode}`);
});
