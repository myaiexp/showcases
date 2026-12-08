// Declare assets, await loader.preload, then leave state.LOADING for a Stage of your own
import { Application, loader, Sprite, Stage, state, Text } from 'melonjs';
import { heroSheet, HERO_FRAME } from '../../shared/art-hero.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  // The frame clears to the renderer's own colour; backgroundColor above only tints the letterbox.
  app.renderer.backgroundColor.parseCSS('#161c28');

  // Nothing is fetched: the asset's src is a data: URL made from a painted canvas.
  const heroUrl = heroSheet().toDataURL();
  await loader.preload([{ name: 'hero', type: 'image', src: heroUrl }]);

  class Play extends Stage {
    override onResetEvent(game: Application): void {
      // The asset is now referred to by name.
      const hero = new Sprite(240, 140, { image: 'hero', framewidth: HERO_FRAME, frameheight: HERO_FRAME });
      hero.addAnimation('walk', [0, 1, 2, 3], 120);
      hero.setCurrentAnimation('walk');
      hero.scale(5, 5);
      game.world.addChild(hero, 1);
      game.world.addChild(new Text(240, 40, { font: 'Arial', size: 22, fillStyle: '#ffffff', textAlign: 'center', textBaseline: 'middle', text: `image "hero" loaded` }), 2);
    }
  }
  // preload() switched to state.LOADING; building the scene there would leave its logo on screen.
  state.set(state.PLAY, new Play());
  state.change(state.PLAY);
  stage.caption('loader.preload([{ name, type: "image", src }]) then Sprite({ image: name })');
});
