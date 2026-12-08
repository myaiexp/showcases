// level.next / previous / reload over three maps held by the level director
import { Application, level, loader, timer } from 'melonjs';
import { button } from '../../shared/controls.ts';
import { gid, paintTileset, roomMap, T } from '../../shared/tiles-dungeon.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#12151f' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#12151f');

  // Three variations of the sample map: the same room with a different floor fill.
  const variant = (floor: number) => {
    const map = roomMap() as { layers: { data: number[] }[] };
    const data = map.layers[0]!.data;
    for (let i = 0; i < data.length; i++) if (data[i] === gid(T.stone)) data[i] = gid(floor);
    return map;
  };
  await loader.preload(
    [
      { name: 'tiles', type: 'image', src: paintTileset().toDataURL() },
      { name: 'stone', type: 'tmx', data: variant(T.stone) },
      { name: 'grass', type: 'tmx', data: variant(T.grass) },
      { name: 'lava', type: 'tmx', data: variant(T.lava) },
    ],
    undefined,
    false,
  );

  const say = () => stage.caption(`level ${level.getCurrentLevelId()} (${level.levelCount()} loaded)`);
  // Every call takes the same options as load; async: true returns a promise that really waits.
  const options = { container: app.world, async: true } as const;
  await level.load('stone', options);
  say();

  // next() wraps round: running out of levels reports false, so loop back with load.
  const advance = async () => {
    if (!(await level.next(options))) await level.load('stone', options);
    say();
  };
  timer.setInterval(advance, 1800);

  button(stage.bar, 'previous', () => void level.previous(options).then(say));
  button(stage.bar, 'next', () => void advance());
  button(stage.bar, 'reload', () => void level.reload(options).then(say));
});
