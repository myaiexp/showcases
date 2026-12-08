// Every entry to a state runs onResetEvent again; the old stage's onDestroyEvent runs first
import { Application, Sprite, Stage, state, Text, timer, Tween } from 'melonjs';
import { heroSheet, HERO_FRAME } from '../../shared/art-hero.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  const readout = stage.readout();
  const counts = { reset: 0, destroy: 0, order: '' };
  const show = (): void => {
    if (readout) readout.textContent = `onResetEvent calls: ${counts.reset}\nonDestroyEvent calls: ${counts.destroy}\nlast: ${counts.order}`;
  };
  const title = (text: string): Text => new Text(240, 60, { font: 'Arial', size: 34, fillStyle: '#ffffff', textAlign: 'center', textBaseline: 'middle', text });

  class Menu extends Stage {
    override onResetEvent(game: Application): void {
      counts.reset++;
      counts.order = 'Menu.onResetEvent';
      show();
      game.renderer.backgroundColor.parseCSS('#26324a');
      game.world.addChild(title('MENU'), 1);
    }
    override onDestroyEvent(): void {
      counts.destroy++;
      counts.order = 'Menu.onDestroyEvent';
      show();
    }
  }

  class Play extends Stage {
    override onResetEvent(game: Application): void {
      counts.reset++;
      counts.order = 'Play.onResetEvent';
      show();
      game.renderer.backgroundColor.parseCSS('#1d3b2c');
      game.world.addChild(title('PLAY'), 1);
      // The world was emptied by the change, so this hero is a new one every time.
      const hero = new Sprite(60, 170, { image: heroSheet(), framewidth: HERO_FRAME, frameheight: HERO_FRAME });
      hero.addAnimation('walk', [0, 1, 2, 3], 110);
      hero.setCurrentAnimation('walk');
      hero.scale(3, 3);
      game.world.addChild(hero, 2);
      new Tween(hero.pos).to({ x: 420 }, { duration: 1500 }).start();
    }
    override onDestroyEvent(): void {
      counts.destroy++;
      counts.order = 'Play.onDestroyEvent';
      show();
    }
  }

  state.set(state.MENU, new Menu());
  state.set(state.PLAY, new Play());
  state.change(state.MENU, true);
  // Engine timers are pause-aware and die with the app.
  timer.setInterval(() => state.change(state.isCurrent(state.MENU) ? state.PLAY : state.MENU), 2000);
  stage.caption('state.change swaps the stage every 2 s');
});
