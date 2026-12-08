// Scene content goes in a Stage's onResetEvent, not in the constructor
import { Application, Sprite, Stage, state, Text, Tween } from 'melonjs';
import { heroSheet, HERO_FRAME } from '../../shared/art-hero.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  // The frame clears to the renderer's own colour; backgroundColor above only tints the letterbox.
  app.renderer.backgroundColor.parseCSS('#161c28');

  class PlayScreen extends Stage {
    // Runs on every entry to the state, and is handed the Application.
    override onResetEvent(game: Application): void {
      const hero = new Sprite(60, 170, { image: heroSheet(), framewidth: HERO_FRAME, frameheight: HERO_FRAME });
      hero.addAnimation('walk', [0, 1, 2, 3], 110);
      hero.setCurrentAnimation('walk');
      hero.scale(3, 3);
      game.world.addChild(hero, 1);
      new Tween(hero.pos).to({ x: 420 }, { duration: 3000, yoyo: true, repeat: Infinity }).start();

      game.world.addChild(
        new Text(240, 60, { font: 'Arial', size: 28, fillStyle: '#ffffff', textAlign: 'center', textBaseline: 'middle', text: 'PlayScreen.onResetEvent' }),
        2,
      );
    }
  }

  // Register first, then change: state.change throws for an id nothing was set for.
  state.set(state.PLAY, new PlayScreen());
  state.change(state.PLAY);
  stage.caption('state.set(state.PLAY, new PlayScreen()); state.change(state.PLAY)');
});
