// ScaleManager properties: gameSize, displaySize, parentSize, displayScale, orientation, isFullscreen
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const WIDTHS = ['100%', '70%', '45%'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Readout extends Phaser.Scene {
    private text!: Phaser.GameObjects.Text;
    create() {
      this.add.rectangle(400, 300, 780, 580).setStrokeStyle(6, 0x3d5a80);
      this.text = this.add.text(60, 60, '', { fontFamily: 'ui-monospace, monospace', fontSize: '34px', color: '#e6e9ef', lineSpacing: 12 });
      const dot = this.add.circle(60, 540, 14, 0x7dd3fc);
      this.tweens.add({ targets: dot, x: 740, duration: 1800, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    }
    override update() {
      const s = this.scale;
      const r = (n: number) => Math.round(n);
      this.text.setText(
        [
          `gameSize      ${r(s.gameSize.width)} x ${r(s.gameSize.height)}`,
          `displaySize   ${r(s.displaySize.width)} x ${r(s.displaySize.height)}`,
          `parentSize    ${r(s.parentSize.width)} x ${r(s.parentSize.height)}`,
          `displayScale  ${s.displayScale.x.toFixed(2)}, ${s.displayScale.y.toFixed(2)}`,
          `orientation   ${s.orientation}`,
          `isFullscreen  ${s.isFullscreen}`,
        ].join('\n'),
      );
    }
  }

  const game = stage.own(new Phaser.Game({ ...stage.config, scene: Readout }));
  let i = 0;
  stage.every(2200, () => {
    stage.root.style.width = WIDTHS[++i % WIDTHS.length]!;
  });
  stage.button('Toggle fullscreen (Esc leaves)', { onClick: () => game.scale.toggleFullscreen() });
  stage.say('game.scale: gameSize, displaySize, parentSize, displayScale, orientation, isFullscreen');
  return stage.dispose;
};

export default mount;
