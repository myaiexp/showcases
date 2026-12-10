// Boot callbacks: callbacks.preBoot, the READY event, callbacks.postBoot and the first scene
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const t0 = performance.now();
  const log: string[] = [];
  const note = (what: string) => log.push(`${String(Math.round(performance.now() - t0)).padStart(4)} ms  ${what}`);

  class Boot extends Phaser.Scene {
    private out!: Phaser.GameObjects.Text;
    init() {
      note('scene init()');
    }
    create() {
      note('scene create()');
      this.out = this.add.text(40, 60, '', { fontFamily: 'ui-monospace, monospace', fontSize: '38px', color: '#9be7ff', lineSpacing: 14 });
    }
    override update() {
      // Redrawn every frame so a callback that fires after create() still shows up.
      this.out.setText(log.join('\n'));
    }
  }

  const game = stage.own(new Phaser.Game({
    ...stage.config,
    callbacks: {
      preBoot: () => note('callbacks.preBoot'),
      postBoot: () => note('callbacks.postBoot'),
    },
    scene: Boot,
  }));
  game.events.once(Phaser.Core.Events.READY, () => note('events READY'));
  stage.say('callbacks: { preBoot, postBoot } and game.events READY, in the order they ran');
  return stage.dispose;
};

export default mount;
