// state.reload() rebuilds the current stage; state.change(state.PLAY) from PLAY is ignored
import { Application, Sprite, Stage, state, Text, timer, Tween } from 'melonjs';
import { blockImage, heroSheet, HERO_FRAME } from '../../shared/art-hero.ts';
import { button } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');

  class Level extends Stage {
    private retry = 0;
    // Extra arguments to state.change / state.reload arrive after the app.
    override onResetEvent(game: Application, ...args: unknown[]): void {
      const opts = (args[0] ?? {}) as { attempt?: number };
      const attempt = opts.attempt ?? 1;
      game.world.addChild(
        new Text(240, 40, { font: 'Arial', size: 26, fillStyle: '#ffffff', textAlign: 'center', textBaseline: 'middle', text: `attempt ${attempt}` }),
        3,
      );
      const hero = new Sprite(40, 190, { image: heroSheet(), framewidth: HERO_FRAME, frameheight: HERO_FRAME });
      hero.addAnimation('walk', [0, 1, 2, 3], 100);
      hero.setCurrentAnimation('walk');
      hero.scale(2.5, 2.5);
      game.world.addChild(hero, 2);
      // A pit the hero never clears: it walks into it and the level resets.
      const pit = new Sprite(330, 235, { image: blockImage(70, 50, '#ff6b6b') });
      game.world.addChild(pit, 1);
      new Tween(hero.pos).to({ x: 320 }, { duration: 1800 }).start();
      // Stages have no timers of their own: use the engine's, and drop it if the stage ends first.
      this.retry = timer.setTimeout(() => state.reload(false, { attempt: attempt + 1 }), 2400);
    }
    override onDestroyEvent(): void {
      timer.clearTimeout(this.retry);
    }
  }

  state.set(state.PLAY, new Level());
  state.change(state.PLAY, true);
  button(stage.bar, 'state.reload()', () => state.reload());
  button(stage.bar, 'state.change(state.PLAY): ignored', () => state.change(state.PLAY));
  stage.caption('the level reloads itself after each walk into the pit');
});
