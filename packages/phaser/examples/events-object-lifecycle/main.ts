// Lifecycle events: scene addedtoscene / removedfromscene and the object's own destroy event
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Life extends Phaser.Scene {
    private log: string[] = [];
    private out!: Phaser.GameObjects.Text;
    private n = 0;
    create() {
      this.out = this.add.text(430, 40, '', { fontFamily: 'ui-monospace, monospace', fontSize: '26px', color: '#e6e9ef', lineSpacing: 6 });
      const note = (s: string) => {
        this.log.push(s);
        if (this.log.length > 14) this.log.shift();
        this.out.setText(this.log.join('\n'));
      };
      const label = (go: Phaser.GameObjects.GameObject) => go.getData('name') ?? go.type;
      this.events.on(Phaser.Scenes.Events.ADDED_TO_SCENE, (go: Phaser.GameObjects.GameObject) => {
        if (go.type !== 'Arc') return;
        note(`added      ${label(go)}`);
      });
      this.events.on(Phaser.Scenes.Events.REMOVED_FROM_SCENE, (go: Phaser.GameObjects.GameObject) => {
        if (go.type !== 'Arc') return;
        note(`removed    ${label(go)}`);
      });

      this.time.addEvent({
        delay: 900,
        loop: true,
        callback: () => {
          const name = `orb-${++this.n}`;
          // Built by hand and added afterwards, so the name is set before ADDED_TO_SCENE fires.
          const orb = new Phaser.GameObjects.Arc(this, Phaser.Math.Between(60, 360), Phaser.Math.Between(80, 520), 30, 0, 360, false, Phaser.Display.Color.HSVToRGB((this.n * 0.13) % 1, 0.7, 1).color);
          orb.setData('name', name);
          orb.once('destroy', () => note(`destroy    ${name}`));
          this.add.existing(orb);
          this.tweens.add({ targets: orb, scale: { from: 0, to: 1 }, duration: 300, ease: 'Back.easeOut' });
          this.time.delayedCall(1800, () => orb.destroy());
        },
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Life }));
  stage.say('scene.events: ADDED_TO_SCENE / REMOVED_FROM_SCENE; gameObject.once("destroy")');
  return stage.dispose;
};

export default mount;
