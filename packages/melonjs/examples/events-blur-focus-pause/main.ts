// pauseOnBlur / resumeOnFocus decide what the game does with every BLUR and FOCUS, wherever it comes from
import { Application, event, Sprite, state, timer, Tween } from 'melonjs';
import { heroSheet, HERO_FRAME } from '../../shared/art-hero.ts';
import { button, toggle } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');
  const readout = stage.readout();

  const hero = new Sprite(60, 135, { image: heroSheet(), framewidth: HERO_FRAME, frameheight: HERO_FRAME });
  hero.scale(3, 3);
  hero.addAnimation('walk', [0, 1, 2, 3], 100);
  hero.setCurrentAnimation('walk');
  app.world.addChild(hero, 1);
  new Tween(hero.pos).to({ x: 420 }, { duration: 2200, yoyo: true, repeat: Infinity }).start();

  const show = (): void => {
    if (readout) readout.textContent = `state.isPaused(): ${state.isPaused()}\npauseOnBlur: ${app.pauseOnBlur}   resumeOnFocus: ${app.resumeOnFocus}`;
  };
  const events = [event.BLUR, event.FOCUS, event.STATE_PAUSE, event.STATE_RESUME] as const;
  for (const name of events) (event.on as (e: string, f: () => void) => void)(name, show);
  stage.onDispose(() => {
    for (const name of events) (event.off as (e: string, f: () => void) => void)(name, show);
  });
  timer.setInterval(show, 300, false);

  const blur = (): void => event.emit(event.BLUR);
  const focus = (): void => event.emit(event.FOCUS);
  button(stage.bar, 'event.emit(BLUR)', blur);
  button(stage.bar, 'event.emit(FOCUS)', focus);
  toggle(stage.bar, 'pauseOnBlur', true, (v) => (app.pauseOnBlur = v));
  if (stage.preview) timer.setInterval(() => (state.isPaused() ? focus() : blur()), 1600, false);
  stage.caption('BLUR pauses, FOCUS resumes; turn pauseOnBlur off and BLUR does nothing');
});
