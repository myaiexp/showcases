// renderer: video.CANVAS pins the Canvas 2D backend instead of the default WebGL 2
import { Application, Sprite, video } from 'melonjs';
import { heroSheet, HERO_FRAME } from '../../shared/art-hero.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  // The shared settings pin WebGL 2; a later key wins, so this overrides it.
  // video.AUTO would try WebGPU, then WebGL 2, then Canvas.
  const app = new Application(480, 270, { ...stage.settings, renderer: video.CANVAS, backgroundColor: '#161c28' });
  await app.init();
  // The frame clears to the renderer's own colour; backgroundColor above only tints the letterbox.
  app.renderer.backgroundColor.parseCSS('#161c28');

  const hero = new Sprite(240, 135, { image: heroSheet(), framewidth: HERO_FRAME, frameheight: HERO_FRAME });
  hero.addAnimation('walk', [0, 1, 2, 3], 120);
  hero.setCurrentAnimation('walk');
  hero.scale(6, 6);
  app.world.addChild(hero, 1);

  // Which backend you got is a runtime fact, so read it back.
  stage.caption(`asked for video.CANVAS, got renderer type ${app.renderer.type}`);
});
