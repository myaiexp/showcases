// TileLayer, Tileset and PlacedTileLayer built in code: no map file, no loader
import { Application, PlacedTileLayer, TileLayer, Tileset, TilesetGroup, timer } from 'melonjs';
import { paintTileset, T, TILE } from '../../shared/tiles-dungeon.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#12151f' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#12151f');

  // image is a loaded image's name, or the image itself: here a canvas.
  const ground = new Tileset({ name: 'ground', image: paintTileset(), tilewidth: TILE, tileheight: TILE });
  const cols = 20;
  const rows = 11;
  const layer = new TileLayer({
    name: 'floor',
    cols,
    rows,
    tilewidth: TILE,
    tileheight: TILE,
    tilesets: new TilesetGroup([ground]),
  });

  // setCell takes a GLOBAL id: the tileset's firstgid (1 by default) plus the id in the tileset.
  const fill = (id: number, c: number, r: number, flip?: number) => layer.setCell(c, r, ground.firstgid + id, flip);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) fill((c + r) % 2 ? T.stone : T.lit, c, r);
  for (let c = 0; c < cols; c++) {
    fill(T.wall, c, 0);
    fill(T.wall, c, rows - 1, 2); // 2: flipped down (1 across, 4 diagonal)
  }
  app.world.addChild(layer, 1);

  // A grid holds one tile a cell. For stacked, off-grid or half-faded tiles, place them by pixel.
  // Here tileId is the id IN the tileset, counted from 0 (not a global id).
  const decals = new PlacedTileLayer({ name: 'decals', tileset: ground, tiles: [{ x: 100, y: 110, tileId: T.chest }, { x: 104, y: 114, tileId: T.coin, alpha: 0.6 }] });
  decals.addTile(300, 150, T.tree);
  decals.addTile(334, 150, T.tree, 1); // 1: mirrored
  app.world.addChild(decals, 2);

  // The layer is live: redraw cells on a timer so the card moves.
  let n = 0;
  timer.setInterval(() => {
    const c = 1 + (n % (cols - 2));
    fill(n % 2 ? T.water : T.lava, c, 5);
    fill(T.stone, (c + cols - 5) % (cols - 2) + 1, 5);
    decals.addTile(60 + (n * 29) % 520, 60 + (n * 53) % 200, T.coin, 0, 0.8);
    n++;
    if (n % 40 === 0) decals.clear(); // drop every decal and start again
  }, 250);

  stage.caption(`TileLayer ${cols}x${rows} cells + PlacedTileLayer decals`);
});
