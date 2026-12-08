// registerObjectClass: Tiled objects of class "Coin" become instances of our own class
import { Application, level, loader, registerObjectClass, Sprite, type TMXObject, Tween } from 'melonjs';
import { COLS, MAP_COLS, MAP_ROWS, paintTileset, roomMap, T, TILE } from '../../shared/tiles-dungeon.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#12151f' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#12151f');

  const tileset = paintTileset();
  // Cut the coin tile into its own canvas for the sprite.
  const coinArt = document.createElement('canvas');
  coinArt.width = coinArt.height = TILE;
  coinArt.getContext('2d')?.drawImage(tileset, (T.coin % COLS) * TILE, Math.floor(T.coin / COLS) * TILE, TILE, TILE, 0, 0, TILE, TILE);

  // The custom properties set on the object in Tiled arrive on settings by name.
  interface CoinSettings extends TMXObject {
    value?: number;
  }
  class Coin extends Sprite {
    value: number;
    constructor(x: number, y: number, settings: CoinSettings) {
      super(x, y, { image: coinArt });
      this.value = settings.value ?? 1;
      // A value-5 coin is bigger: one registered class, differing by the map's data.
      if (this.value > 1) this.scale(1.5);
      this.anchorPoint.set(0, 0);
      new Tween(this.pos)
        .to({ y: y - 6 }, { duration: 500 + this.value * 90, yoyo: true, repeat: Infinity, easing: Tween.Easing.Sinusoidal.InOut })
        .start();
    }
  }

  // Register BEFORE level.load: an unmatched object falls back to a plain shape with no behaviour.
  registerObjectClass('Coin', Coin);

  // An object layer, written the way Tiled saves it: class names the registered factory.
  const coins = [1, 1, 5, 1, 1, 1, 5, 1].map((value, i) => ({
    id: 10 + i,
    name: '',
    type: 'Coin',
    class: 'Coin',
    x: 64 + i * 66,
    y: 150 + ((i * 37) % 90),
    width: TILE,
    height: TILE,
    visible: true,
    rotation: 0,
    properties: [{ name: 'value', type: 'int', value }],
  }));
  const things = { id: 3, type: 'objectgroup', name: 'things', x: 0, y: 0, opacity: 1, visible: true, draworder: 'topdown', objects: coins };

  await loader.preload(
    [
      { name: 'tiles', type: 'image', src: tileset.toDataURL() },
      { name: 'room', type: 'tmx', data: roomMap([things]) },
    ],
    undefined,
    false,
  );
  await level.load('room', { container: app.world, async: true });

  const spawned = app.world.getChildByType(Coin);
  stage.caption(`${spawned.length} Coin objects built from Tiled (${MAP_COLS}x${MAP_ROWS} map)`);
});
