// A walker with a torch child: the light moves with it and the room is dark elsewhere
import { Application, event, level, Light2d, loader, Sprite, state } from 'melonjs';
import { makeCanvas } from '../../shared/art-props.ts';
import { paintTileset, roomMap } from '../../shared/tiles-dungeon.ts';
import { slider } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#000000' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#000000');

  await loader.preload(
    [
      { name: 'tiles', type: 'image', src: paintTileset().toDataURL() },
      { name: 'room', type: 'tmx', data: roomMap() },
    ],
    undefined,
    false,
  );
  await level.load('room', { container: app.world, async: true });
  const darkness = state.current()?.ambientLight;
  if (!darkness) throw new Error('no active stage');
  darkness.parseCSS('#04040ced');

  // The player: a little figure painted in code.
  const [art, g] = makeCanvas(20, 28);
  g.fillStyle = '#2e6bd1';
  g.fillRect(3, 10, 14, 18);
  g.fillStyle = '#f3c9a0';
  g.beginPath();
  g.arc(10, 7, 6, 0, Math.PI * 2);
  g.fill();
  const player = new Sprite(100, 100, { image: art });
  app.world.addChild(player, 5);

  // Two lights per torch: the flame's own glow, and a wider cutout that draws nothing.
  const glow = new Light2d(100, 100, 70, 70, '#ff9a3a', 0.6);
  glow.softness = 0.6;
  const reach = new Light2d(100, 100, 150, 150, '#ffffff', 0.4);
  reach.illuminationOnly = true;
  reach.softness = 0.9;
  app.world.addChild(glow, 8);
  app.world.addChild(reach, 8);

  // Patrol around the room along a rectangle; the lights are placed on the player each frame.
  const route = [[100, 100], [540, 100], [540, 270], [100, 270]];
  let leg = 0;
  let t = 0;
  event.on(event.GAME_UPDATE, () => {
    t += 0.008;
    if (t >= 1) {
      t = 0;
      leg = (leg + 1) % route.length;
    }
    const a = route[leg] as number[];
    const b = route[(leg + 1) % route.length] as number[];
    player.pos.set((a[0] as number) + ((b[0] as number) - (a[0] as number)) * t, (a[1] as number) + ((b[1] as number) - (a[1] as number)) * t);
    glow.pos.set(player.pos.x, player.pos.y - 6);
    reach.pos.set(player.pos.x, player.pos.y - 6);
  });

  slider(stage.bar, 'torch reach', [40, 260, 5], 150, (v) => reach.setRadii(v, v));
  stage.caption('lights are renderables: place them on the player');
});
