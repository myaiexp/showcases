// Pause and resume the game: game.pause(), game.resume(), game.isPaused and the PAUSE/RESUME events
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Orbit extends Phaser.Scene {
    create() {
      const sun = this.add.circle(400, 300, 46, 0xffd166);
      this.add.circle(400, 300, 190).setStrokeStyle(2, 0xffffff, 0.25);
      const planet = this.add.circle(400 + 190, 300, 24, 0x7dd3fc);
      const moon = this.add.circle(0, 0, 10, 0xe6e9ef);
      this.events.on('update', (time: number) => {
        planet.setPosition(400 + Math.cos(time / 700) * 190, 300 + Math.sin(time / 700) * 190);
        moon.setPosition(planet.x + Math.cos(time / 200) * 50, planet.y + Math.sin(time / 200) * 50);
      });
      this.tweens.add({ targets: sun, scale: 1.2, duration: 600, yoyo: true, repeat: -1 });
    }
  }

  const game = stage.own(new Phaser.Game({ ...stage.config, scene: Orbit }));
  game.events.on(Phaser.Core.Events.PAUSE, () => stage.say('event "pause": the loop stopped, nothing updates or draws'));
  game.events.on(Phaser.Core.Events.RESUME, () => stage.say('event "resume": the loop is running again'));
  stage.say('game.isPaused is false');

  // The page clock drives this, because the game's own clock stops while paused.
  stage.every(2200, (i) => {
    if (i % 2 === 0) game.pause();
    else game.resume();
  });
  stage.button('Pause / resume', { onClick: () => (game.isPaused ? game.resume() : game.pause()) });
  return stage.dispose;
};

export default mount;
