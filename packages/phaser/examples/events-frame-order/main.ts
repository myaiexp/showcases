// Scene frame events: PRE_UPDATE, UPDATE, Scene.update(), POST_UPDATE, PRE_RENDER, RENDER
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Order extends Phaser.Scene {
    private order: string[] = [];
    private shown: string[] = [];
    private frames = 0;
    private text!: Phaser.GameObjects.Text;
    create() {
      this.text = this.add.text(60, 60, '', { fontFamily: 'ui-monospace, monospace', fontSize: '36px', color: '#e6e9ef', lineSpacing: 12 });
      const E = Phaser.Scenes.Events;
      const note = (name: string) => () => this.order.push(name);
      this.events.on(E.PRE_UPDATE, note('PRE_UPDATE  "preupdate"'));
      this.events.on(E.UPDATE, note('UPDATE      "update"'));
      this.events.on(E.POST_UPDATE, note('POST_UPDATE "postupdate"'));
      this.events.on(E.PRE_RENDER, note('PRE_RENDER  "prerender"'));
      this.events.on(E.RENDER, () => {
        this.order.push('RENDER      "render"');
        // The frame is over: keep its order for display and start a fresh list.
        this.shown = this.order;
        this.order = [];
        this.frames++;
      });
      const dot = this.add.circle(60, 530, 14, 0x7dd3fc);
      this.tweens.add({ targets: dot, x: 740, duration: 1600, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    }
    override update() {
      this.order.push('Scene.update()');
      this.text.setText([`frame ${this.frames}`, '', ...this.shown.map((s, i) => `${i + 1}. ${s}`)].join('\n'));
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Order }));
  stage.say('this.events.on(Phaser.Scenes.Events.PRE_UPDATE | UPDATE | POST_UPDATE | PRE_RENDER | RENDER)');
  return stage.dispose;
};

export default mount;
