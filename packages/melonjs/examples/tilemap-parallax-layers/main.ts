// ratio on tile layers and image layers: scroll each layer at its own pace
import { Application, ImageLayer, TileLayer, Tileset, TilesetGroup, Tween } from 'melonjs';
import { makeCanvas } from '../../shared/art-props.ts';
import { paintTileset, T, TILE } from '../../shared/tiles-dungeon.ts';
import { slider } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#243b6b' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#243b6b');

  // Far hills as an image layer: it repeats across, and scrolls at a fifth of the world's pace.
  const [hills, g] = makeCanvas(320, 360);
  const sky = g.createLinearGradient(0, 0, 0, 360);
  sky.addColorStop(0, '#243b6b');
  sky.addColorStop(1, '#f0a070');
  g.fillStyle = sky;
  g.fillRect(0, 0, 320, 360);
  g.fillStyle = '#2d3f66';
  g.beginPath();
  g.moveTo(0, 360);
  for (let x = 0; x <= 320; x += 8) g.lineTo(x, 210 - Math.sin((x / 320) * Math.PI * 2) * 40 - Math.sin((x / 320) * Math.PI * 6) * 12);
  g.lineTo(320, 360);
  g.fill();
  const far = new ImageLayer(0, 0, { image: hills, name: 'hills', ratio: 0.2, repeat: 'repeat-x', z: 1 });
  app.world.addChild(far, 1);

  const tileset = new Tileset({ name: 'tiles', image: paintTileset(), tilewidth: TILE, tileheight: TILE });
  const group = new TilesetGroup([tileset]);
  const cols = 80;
  const layer = (name: string, row: number, id: number, ratio: number, z: number, every: number) => {
    const l = new TileLayer({ name, cols, rows: 11, tilewidth: TILE, tileheight: TILE, tilesets: group, ratio, z });
    for (let c = 0; c < cols; c++) if (c % every === 0 || row === 10) l.setCell(c, row, tileset.firstgid + id);
    return l;
  };
  // A mid layer of trees at half pace, and the ground at the world's own pace (ratio 1).
  app.world.addChild(layer('trees', 8, T.tree, 0.5, 2, 5), 2);
  app.world.addChild(layer('ground', 10, T.grass, 1, 3, 1), 3);
  // A foreground fence moves FASTER than the world.
  app.world.addChild(layer('fence', 9, T.wall, 1.6, 4, 7), 4);

  // Pan the camera across the wide strip and back.
  const view = { x: 0 };
  app.viewport.setBounds(0, 0, cols * TILE, 360);
  let manual = false;
  new Tween(view)
    .to({ x: 1500 }, { duration: 9000, yoyo: true, repeat: Infinity, easing: Tween.Easing.Sinusoidal.InOut })
    .onUpdate(() => !manual && app.viewport.moveTo(view.x, 0))
    .start();

  slider(stage.bar, 'camera x', [0, 1900, 10], 0, (v) => {
    manual = true;
    app.viewport.moveTo(v, 0);
  });
  stage.caption('ratio 0.2 hills, 0.5 trees, 1 ground, 1.6 fence');
});
