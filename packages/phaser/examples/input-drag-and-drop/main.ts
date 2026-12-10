// Draggable crates and two drop zones that react while a crate hovers over them
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag the coloured crates into the matching outlined zone.' });

  class Demo extends Phaser.Scene {
    create() {
      const zones = [0xff6b6b, 0x6fd3ff].map((color, i) => {
        const zone = this.add.zone(220 + i * 360, 410, 220, 160).setRectangleDropZone(220, 160);
        const frame = this.add.rectangle(zone.x, zone.y, 220, 160).setStrokeStyle(4, color, 0.5);
        zone.setData({ color, frame });
        return zone;
      });
      const crates = [0xff6b6b, 0x6fd3ff, 0xff6b6b, 0x6fd3ff].map((color, i) => {
        const crate = this.add.rectangle(120 + i * 190, 130, 80, 80, color).setStrokeStyle(3, 0xffffff);
        crate.setData('color', color);
        crate.setInteractive({ draggable: true, useHandCursor: true });
        return crate;
      });

      this.input.on('dragstart', (_p: Phaser.Input.Pointer, obj: Phaser.GameObjects.Rectangle) => {
        obj.setScale(1.15).setDepth(10);
      });
      this.input.on('drag', (_p: Phaser.Input.Pointer, obj: Phaser.GameObjects.Rectangle, x: number, y: number) => obj.setPosition(x, y));
      this.input.on('dragenter', (_p: Phaser.Input.Pointer, _o: unknown, zone: Phaser.GameObjects.Zone) => {
        (zone.getData('frame') as Phaser.GameObjects.Rectangle).setFillStyle(zone.getData('color') as number, 0.25);
      });
      this.input.on('dragleave', (_p: Phaser.Input.Pointer, _o: unknown, zone: Phaser.GameObjects.Zone) => {
        (zone.getData('frame') as Phaser.GameObjects.Rectangle).setFillStyle(0, 0);
      });
      this.input.on('drop', (_p: Phaser.Input.Pointer, obj: Phaser.GameObjects.Rectangle, zone: Phaser.GameObjects.Zone) => {
        (zone.getData('frame') as Phaser.GameObjects.Rectangle).setFillStyle(0, 0);
        if (obj.getData('color') === zone.getData('color')) {
          obj.setPosition(zone.x + Phaser.Math.Between(-60, 60), zone.y + Phaser.Math.Between(-40, 40));
          obj.disableInteractive();
        } else obj.setPosition(obj.input!.dragStartX, obj.input!.dragStartY);
      });
      this.input.on('dragend', (_p: Phaser.Input.Pointer, obj: Phaser.GameObjects.Rectangle, dropped: boolean) => {
        obj.setScale(1).setDepth(0);
        if (!dropped) obj.setPosition(obj.input!.dragStartX, obj.input!.dragStartY);
      });

      if (stage.preview) {
        const ghost = stage.ghost(this.game);
        stage.play(async () => {
          for (;;) {
            for (const c of crates) {
              if (!c.input?.enabled) continue;
              const zone = zones[c.getData('color') === 0xff6b6b ? 0 : 1]!;
              await ghost.drag({ x: c.x, y: c.y }, { x: zone.x, y: zone.y }, 700);
              await stage.wait(250);
            }
            await stage.wait(1200);
            crates.forEach((c, i) => c.setPosition(120 + i * 190, 130).setInteractive({ draggable: true }));
          }
        });
      }
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say("setInteractive({ draggable: true }); zone.setRectangleDropZone(w, h); input.on('drop', …)");
  return stage.dispose;
};

export default mount;
