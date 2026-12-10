// Curve classes: Line, Spline, CubicBezier, QuadraticBezier, Ellipse; getPoint(t) versus getPointAt(u)
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const V = (x: number, y: number) => new Phaser.Math.Vector2(x, y);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Types extends Phaser.Scene {
    private curves: (Phaser.Curves.Line | Phaser.Curves.Spline | Phaser.Curves.CubicBezier | Phaser.Curves.QuadraticBezier | Phaser.Curves.Ellipse)[] = [];
    private byT: Phaser.GameObjects.Arc[] = [];
    private byU: Phaser.GameObjects.Arc[] = [];
    create() {
      this.curves = [
        new Phaser.Curves.Line(V(40, 150), V(240, 60)),
        new Phaser.Curves.Spline([V(280, 150), V(340, 40), V(420, 150), V(480, 60)]),
        new Phaser.Curves.CubicBezier(V(520, 150), V(520, 20), V(760, 20), V(760, 150)),
        new Phaser.Curves.QuadraticBezier(V(40, 460), V(140, 250), V(300, 460)),
        new Phaser.Curves.Ellipse(540, 380, 160, 80, 0, 300, false, 0),
      ];
      const names = ['Line', 'Spline', 'CubicBezier', 'QuadraticBezier', 'Ellipse'];
      const labelAt = [V(140, 190), V(380, 190), V(640, 190), V(170, 500), V(540, 480)];
      const g = this.add.graphics();
      this.curves.forEach((c, i) => {
        g.lineStyle(4, 0x3d5a80);
        c.draw(g, 64);
        this.add.text(labelAt[i]!.x, labelAt[i]!.y, names[i]!, { fontFamily: 'ui-monospace, monospace', fontSize: '22px', color: '#e6e9ef' }).setOrigin(0.5);
        this.byT.push(this.add.circle(0, 0, 9, 0xef476f));
        this.byU.push(this.add.circle(0, 0, 9, 0x06d6a0));
      });
      this.add.text(400, 300, 'red: getPoint(t)   green: getPointAt(t)', { fontFamily: 'ui-monospace, monospace', fontSize: '20px', color: '#9aa6bd' }).setOrigin(0.5);
    }
    override update(time: number) {
      const t = (Math.sin(time / 1500) + 1) / 2;
      this.curves.forEach((c, i) => {
        const p = c.getPoint(t);
        const q = c.getPointAt(t);
        this.byT[i]!.setPosition(p.x, p.y);
        this.byU[i]!.setPosition(q.x, q.y);
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Types }));
  stage.say('getPoint(t) follows the curve parameter; getPointAt(u) follows arc length');
  return stage.dispose;
};

export default mount;
