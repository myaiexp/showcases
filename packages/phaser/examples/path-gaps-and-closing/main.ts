// Path details: moveTo gaps, closePath(), circleTo / ellipseTo and getRandomPoint()
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Details extends Phaser.Scene {
    private sparks: Phaser.GameObjects.Arc[] = [];
    private closed!: Phaser.Curves.Path;
    create() {
      const g = this.add.graphics();
      g.lineStyle(5, 0x7dd3fc);

      // A dashed line: lineTo, then moveTo to skip the gap.
      const dashed = this.add.path(60, 120);
      for (let i = 0; i < 6; i++) {
        dashed.lineTo(60 + i * 110 + 70, 120);
        dashed.moveTo(60 + (i + 1) * 110, 120);
      }
      dashed.draw(g, 8);
      this.add.text(400, 70, 'lineTo + moveTo: gaps', { fontFamily: 'ui-monospace, monospace', fontSize: '22px', color: '#e6e9ef' }).setOrigin(0.5);

      // A star made of lines, closed by closePath().
      this.closed = this.add.path(200, 400);
      [[260, 250], [320, 400], [170, 310], [350, 310]].forEach(([x, y]) => this.closed.lineTo(x!, y!));
      this.closed.closePath();
      g.lineStyle(5, 0xffd166);
      this.closed.draw(g, 8);
      this.add.text(260, 480, 'closePath()', { fontFamily: 'ui-monospace, monospace', fontSize: '22px', color: '#e6e9ef' }).setOrigin(0.5);

      // Arcs: ellipseTo adds an elliptical arc from the current end point, circleTo a full circle.
      const arcs = this.add.path(500, 330);
      arcs.ellipseTo(80, 50, 180, 360, false, 0);
      arcs.moveTo(620, 420);
      arcs.circleTo(40);
      g.lineStyle(5, 0xef476f);
      arcs.draw(g, 48);
      this.add.text(590, 500, 'ellipseTo / circleTo', { fontFamily: 'ui-monospace, monospace', fontSize: '22px', color: '#e6e9ef' }).setOrigin(0.5);

      // Sparks hop to random points on the closed path.
      for (let i = 0; i < 8; i++) this.sparks.push(this.add.circle(0, 0, 8, 0xffffff));
      this.time.addEvent({
        delay: 120,
        loop: true,
        callback: () => this.sparks.forEach((s) => {
          const p = this.closed.getRandomPoint();
          s.setPosition(p.x, p.y);
        }),
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Details }));
  stage.say('path.moveTo leaves a gap; closePath() closes; getRandomPoint() samples');
  return stage.dispose;
};

export default mount;
