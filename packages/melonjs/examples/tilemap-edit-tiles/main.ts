// A tile layer is a live grid: look cells up by kind, then set and clear them
import { Application, input, level, loader, timer, type TMXLayer } from 'melonjs';
import { gid, paintTileset, roomMap, T } from '../../shared/tiles-dungeon.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#12151f' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#12151f');

  await loader.preload(
    [
      { name: 'tiles', type: 'image', src: paintTileset().toDataURL() },
      { name: 'room', type: 'tmx', data: roomMap() },
    ],
    undefined,
    false,
  );
  await level.load('room', { container: app.world, async: true });

  // The layer is a TMXLayer in the world, under its Tiled name.
  const board = app.world.getChildByName('ground')[0] as TMXLayer;

  // Look global ids up by property once, rather than hard-coding them.
  const tileset = board.tilesets.getTilesetByIndex(0);
  const gidByKind = new Map<string, number>();
  for (let g = tileset.firstgid; g <= tileset.lastgid; g++) {
    const kind = (tileset.getTileProperties(g) as { kind?: string } | undefined)?.kind;
    if (kind !== undefined) gidByKind.set(kind, g);
  }

  // cellAt takes column and row; setTile / clearTile too. Only getTile takes pixels.
  const lightUp = (col: number, row: number) => {
    const cell = board.cellAt(col, row);
    const kind = cell && (board.getTileProperties(col, row) as { kind?: string } | undefined)?.kind;
    if (kind === 'floor') board.setTile(board.getTileById(gidByKind.get('floor-lit') as number, col, row), col, row);
    else if (kind === 'floor-lit') board.setTile(board.getTileById(gidByKind.get('floor') as number, col, row), col, row);
  };

  // Knock out a wall cell and put it back; the layer redraws the changed cell itself.
  const wallCell: [number, number] = [8, 0];
  const toggleWall = () => {
    if (board.cellAt(...wallCell)) board.clearTile(...wallCell);
    else board.setTile(board.getTileById(gid(T.wall), ...wallCell), ...wallCell);
  };

  // On its own the card walks a lit trail along the floor and swings the wall.
  let step = 0;
  timer.setInterval(() => {
    const col = 1 + (step % 18);
    lightUp(col, 9);
    lightUp(col, 1);
    if (step % 6 === 0) toggleWall();
    step++;
  }, 220);

  // In the full view, a click lights or restores the cell under the pointer.
  input.registerPointerEvent('pointerdown', app.viewport, (e) => {
    const tile = board.getTile(e.gameWorldX, e.gameWorldY); // pixels in, same Tile out
    if (tile) lightUp(tile.col, tile.row);
  });
  stage.onDispose(() => input.releasePointerEvent('pointerdown', app.viewport));
  stage.caption('cellAt, setTile, clearTile: click a floor tile');
});
