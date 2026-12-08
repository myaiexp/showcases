// type "tilemap": a map from a generator, with a tiles list and attributes instead of gid data
import { Application, level, loader, timer, type TMXLayer } from 'melonjs';
import { paintTileset, T, TILE, tilesetJson } from '../../shared/tiles-dungeon.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#12151f' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#12151f');

  // The shorter words a hand-written map may use: a layer's `tiles` replaces `data`, a tile's
  // `attributes` is a plain object wherever `properties` would be read (and wins over it).
  const cols = 20;
  const rows = 11;
  const tiles: { id: number; x: number; y: number; attributes?: Record<string, unknown> }[] = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const border = x === 0 || y === 0 || x === cols - 1 || y === rows - 1;
      const id = border ? T.wall : (x * 7 + y * 3) % 11 === 0 ? T.water : (x + y) % 2 ? T.stone : T.lit;
      tiles.push({ id, x, y, attributes: id === T.water ? { swim: true, depth: (x + y) % 4 } : undefined });
    }
  }
  const map = {
    type: 'map',
    orientation: 'orthogonal',
    renderorder: 'right-down',
    infinite: false,
    width: cols,
    height: rows,
    tilewidth: TILE,
    tileheight: TILE,
    tilesets: [tilesetJson()],
    layers: [{ id: 1, type: 'tilelayer', name: 'ground', x: 0, y: 0, width: cols, height: rows, opacity: 1, visible: true, tiles }],
  };

  await loader.preload(
    [
      { name: 'tiles', type: 'image', src: paintTileset().toDataURL() },
      // "tilemap" is "tmx" under a name that is nobody's editor.
      { name: 'handmade', type: 'tilemap', data: map },
    ],
    undefined,
    false,
  );
  await level.load('handmade', { container: app.world, async: true });

  // Attributes come back through the same call a Tiled property does.
  const board = app.world.getChildByName('ground')[0] as TMXLayer;
  const read = readout(board, cols, rows);
  timer.setInterval(() => stage.caption(read()), 700);
  stage.caption(read());
});

/** Walks the grid and sums the attribute a tile carries, to show it arrived. */
function readout(board: TMXLayer, cols: number, rows: number): () => string {
  let n = 0;
  return () => {
    let swim = 0;
    let depth = 0;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const p = board.getTileProperties(x, y) as { swim?: boolean; depth?: number } | undefined;
        if (p?.swim) {
          swim++;
          depth += p.depth ?? 0;
        }
      }
    }
    n++;
    return `attributes: ${swim} swim tiles, depth sum ${depth} (read ${n})`;
  };
}
