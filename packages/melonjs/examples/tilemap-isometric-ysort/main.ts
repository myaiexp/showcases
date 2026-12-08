// An isometric Tiled map, and world.sortOn = "y" so sprites pass in front of and behind each other
import { Application, level, loader, Sprite, Tween } from 'melonjs';
import { makeCanvas } from '../../shared/art-props.ts';
import { melonExample } from '../../shared/frame.ts';

const TW = 64; // a diamond cell is 64 x 32
const TH = 32;
const N = 8;

/** Four 64x64 cells: a diamond painted in the bottom half of each, 0..3 in different greens/stones. */
function paintIsoTiles(): HTMLCanvasElement {
  const [canvas, g] = makeCanvas(TW * 4, 64);
  ['#5aa84a', '#4a8f3d', '#9c9aa6', '#c8b27a'].forEach((fill, i) => {
    g.fillStyle = fill;
    g.strokeStyle = 'rgba(0,0,0,0.25)';
    g.beginPath();
    g.moveTo(i * TW + 32, 32);
    g.lineTo(i * TW + 64, 48);
    g.lineTo(i * TW + 32, 64);
    g.lineTo(i * TW, 48);
    g.closePath();
    g.fill();
    g.stroke();
  });
  return canvas;
}

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#1b2030' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#1b2030');

  const data: number[] = [];
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) data.push(1 + ((c + r) % 2) + (c === 0 || r === 0 || c === N - 1 || r === N - 1 ? 2 : 0));
  const map = {
    type: 'map',
    orientation: 'isometric',
    renderorder: 'right-down',
    infinite: false,
    width: N,
    height: N,
    tilewidth: TW,
    tileheight: TH,
    tilesets: [{ firstgid: 1, name: 'iso', image: 'iso.png', imagewidth: TW * 4, imageheight: 64, tilewidth: TW, tileheight: 64, tilecount: 4, columns: 4, margin: 0, spacing: 0 }],
    layers: [{ id: 1, type: 'tilelayer', name: 'floor', x: 0, y: 0, width: N, height: N, opacity: 1, visible: true, data }],
  };
  await loader.preload(
    [
      { name: 'iso', type: 'image', src: paintIsoTiles().toDataURL() },
      { name: 'isle', type: 'tmx', data: map },
    ],
    undefined,
    false,
  );
  await level.load('isle', { container: app.world, async: true });

  // Sprites for the sorting: pillars on screen positions, and a walker passing between them.
  const [pillarArt, g] = makeCanvas(40, 80);
  g.fillStyle = '#7a3b2e';
  g.fillRect(6, 10, 28, 70);
  g.fillStyle = '#a45a46';
  g.fillRect(6, 10, 10, 70);
  g.fillStyle = '#c98a6a';
  g.fillRect(2, 0, 36, 14);
  const [walkerArt, w] = makeCanvas(24, 40);
  w.fillStyle = '#2e6bd1';
  w.fillRect(4, 14, 16, 26);
  w.fillStyle = '#f3c9a0';
  w.beginPath();
  w.arc(12, 9, 8, 0, Math.PI * 2);
  w.fill();

  // Screen coordinates of the map centre: the loader centres a map smaller than the view.
  const cx = 320;
  const cy = 190;
  const ground = (dx: number, dy: number) => ({ x: cx + dx, y: cy + dy });
  // anchorPoint "bottom": pos is where the sprite stands, so y sorts by its feet.
  for (const [dx, dy] of [[-90, -20], [60, 10], [-10, 60]] as const) {
    const p = ground(dx, dy);
    app.world.addChild(new Sprite(p.x, p.y, { image: pillarArt, anchorPoint: 'bottom' }), 5);
  }
  const walker = new Sprite(cx - 150, cy + 30, { image: walkerArt, anchorPoint: 'bottom' });
  app.world.addChild(walker, 5);
  // Every renderable now reorders by pos.y as it moves; no sort() call.
  app.world.sortOn = 'y';

  // Zig-zag through the pillars along the iso axes.
  new Tween(walker.pos)
    .to({ x: cx + 150, y: cy + 90 }, { duration: 3200, yoyo: true, repeat: Infinity, easing: Tween.Easing.Sinusoidal.InOut })
    .start();
  stage.caption("world.sortOn = 'y'");
});
