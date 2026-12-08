// Every camera draws the whole world unless its cullMask leaves a layer out
import { Application, Camera2d, Sprite, Stage, state, Tween } from 'melonjs';
import { blockImage, discImage, heroSheet, HERO_FRAME } from '../../shared/art-hero.ts';
import { melonExample } from '../../shared/frame.ts';

const SPARKS = 2; // a bit mask: layer 1 is the default, layer 2 is ours

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');
  const LEVEL_W = 1400;

  class Level extends Stage {
    override onResetEvent(game: Application): void {
      game.viewport.setBounds(0, 0, LEVEL_W, 270);
      for (let i = 0; i < 35; i++) game.world.addChild(new Sprite(i * 40 + 20, 245, { image: blockImage(36, 30, i % 6 === 0 ? '#ffd34d' : '#2f4a6e') }), 1);
      const hero = new Sprite(100, 195, { image: heroSheet(), framewidth: HERO_FRAME, frameheight: HERO_FRAME });
      hero.scale(2, 2);
      hero.addAnimation('walk', [0, 1, 2, 3], 100);
      hero.setCurrentAnimation('walk');
      game.world.addChild(hero, 3);
      new Tween(hero.pos).to({ x: 1300 }, { duration: 8000, yoyo: true, repeat: Infinity }).easing(Tween.Easing.Sinusoidal.InOut).start();
      game.viewport.follow(hero, game.viewport.AXIS.HORIZONTAL, 0.1);

      for (let i = 0; i < 14; i++) {
        const spark = new Sprite(120 + i * 95, 90 + (i % 3) * 30, { image: discImage(7, '#ff3d6e') });
        spark.visibilityLayer = SPARKS; // only cameras whose cullMask includes layer 2 draw it
        game.world.addChild(spark, 4);
      }

      // The minimap: a corner window showing the whole level, drawn over the main camera.
      const minimap = new Camera2d(0, 0, 150, 60);
      minimap.name = 'minimap';
      minimap.screenX = 320;
      minimap.screenY = 10;
      minimap.autoResize = false;
      minimap.setBounds(0, 0, LEVEL_W, 270);
      minimap.zoom = Math.min(150 / LEVEL_W, 60 / 270);
      minimap.cullMask = ~SPARKS; // every layer but 2
      this.cameras.set('minimap', minimap);
    }
  }
  state.set(state.PLAY, new Level());
  state.change(state.PLAY, true);
  stage.caption('top right: a second camera; the red sparks are on a layer it leaves out');
});
