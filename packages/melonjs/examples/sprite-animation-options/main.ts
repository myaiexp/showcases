// A string chains, a function is the legacy form, an options object does the rest
import { Application, Sprite, timer } from 'melonjs';
import { heroSheet, HERO_FRAME } from '../../shared/art-hero.ts';
import { button } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');
  const readout = stage.readout();
  const log = { steps: 0, completes: 0, last: '' };
  const show = (): void => {
    if (readout) readout.textContent = `footsteps (onFrame 0 and 2): ${log.steps}\nonComplete calls: ${log.completes}\n${log.last}`;
  };

  const hero = new Sprite(240, 130, { image: heroSheet(), framewidth: HERO_FRAME, frameheight: HERO_FRAME });
  hero.addAnimation('walk', [0, 1, 2, 3], 130);
  hero.addAnimation('idle', [4, 5], 450);
  hero.addAnimation('hit', [7, 6, 7], 260);
  hero.scale(6, 6);
  app.world.addChild(hero, 1);

  const walk = (): void => {
    // onFrame gets the frame playback reaches, starting with frame 0 when the animation starts.
    hero.setCurrentAnimation('walk', {
      onFrame: (frame: number) => {
        if (frame === 0 || frame === 2) {
          log.steps++;
          show();
        }
      },
    });
  };
  const hit = (): void => {
    // Play once, run the callback, then chain to idle: no manual switch back.
    hero.setCurrentAnimation('hit', {
      loop: false,
      next: 'idle',
      onComplete: () => {
        log.completes++;
        log.last = 'hit finished, now idle';
        show();
      },
    });
    log.last = 'hit started';
    show();
  };
  walk();
  button(stage.bar, 'walk (onFrame)', walk);
  button(stage.bar, 'hit (loop: false, next: idle)', hit);
  if (stage.preview) timer.setInterval(() => (hero.isCurrentAnimation('walk') ? hit() : walk()), 2600);
  stage.caption('hit plays once and chains to idle; walk reports its footsteps');
});
