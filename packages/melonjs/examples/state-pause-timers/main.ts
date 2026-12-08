// state.pause() freezes world children; a Stage's own update() and unpausable timers do not stop
import { Application, Sprite, Stage, state, timer, Tween } from 'melonjs';
import { discImage } from '../../shared/art-hero.ts';
import { button } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');
  const readout = stage.readout();
  const n = { child: 0, stage: 0, paused: 0, always: 0 };

  class Ball extends Sprite {
    override update(dt: number): boolean {
      n.child++; // runs only while the game is not paused
      return super.update(dt);
    }
  }

  class Play extends Stage {
    override update(dt: number): boolean {
      n.stage++; // the Stage's own update is called even while paused
      if (state.isPaused()) return true; // the guard the guide asks for, when the simulation lives here
      return super.update(dt);
    }
  }

  state.set(state.PLAY, new Play());
  state.change(state.PLAY, true);
  const ball = new Ball(60, 135, { image: discImage(18, '#ffd34d') });
  app.world.addChild(ball, 1);
  const ghost = new Ball(60, 200, { image: discImage(18, '#4cc3ff') });
  app.world.addChild(ghost, 1);
  new Tween(ball.pos).to({ x: 420 }, { duration: 1400, yoyo: true, repeat: Infinity }).easing(Tween.Easing.Quadratic.InOut).start();
  // This tween opts in to running through a pause.
  const keep = new Tween(ghost.pos).to({ x: 420 }, { duration: 1400, yoyo: true, repeat: Infinity }).easing(Tween.Easing.Quadratic.InOut);
  keep.updateWhenPaused = true;
  keep.start();

  timer.setInterval(() => n.paused++, 250); // pause-aware
  timer.setInterval(() => n.always++, 250, false); // pauseable = false: keeps firing
  timer.setInterval(
    () => {
      if (readout)
        readout.textContent = `paused: ${state.isPaused()}\nchild updates: ${n.child}\nStage.update calls: ${n.stage}\npause-aware timer ticks: ${n.paused}\ntimer(false) ticks: ${n.always}`;
    },
    200,
    false,
  );

  button(stage.bar, 'state.pause()', () => state.pause());
  button(stage.bar, 'state.resume()', () => state.resume());
  if (stage.preview) timer.setInterval(() => (state.isPaused() ? state.resume() : state.pause()), 1800, false);
  stage.caption('yellow stops on pause; blue has updateWhenPaused');
});
