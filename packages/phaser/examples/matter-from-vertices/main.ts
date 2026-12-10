// Bodies from vertex lists: concave shapes are split into convex parts for the solver
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const SHAPES: Record<string, string> = {
  L: '0 0 30 0 30 70 80 70 80 100 0 100',
  arrow: '40 0 80 40 55 40 55 100 25 100 25 40 0 40',
  star: Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 ? 22 : 50;
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    return Math.round(50 + Math.cos(a) * r) + ' ' + Math.round(50 + Math.sin(a) * r);
  }).join(' '),
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click to drop another shape.' });

  class Demo extends Phaser.Scene {
    create() {
      const names = Object.keys(SHAPES);
      let n = 0;
      const drop = (x: number, y: number) => {
        const key = names[n++ % names.length]!;
        this.matter.add.fromVertices(x, y, SHAPES[key]!, { restitution: 0.3, friction: 0.4 }, true);
      };
      this.matter.add.rectangle(400, 590, 800, 30, { isStatic: true });
      for (let i = 0; i < 6; i++) drop(150 + i * 100, -i * 100);
      this.input.on('pointerdown', (p: Phaser.Input.Pointer) => drop(p.x, p.y));
      stage.every(1500, () => drop(Phaser.Math.Between(150, 650), -40));
    }
  }

  stage.own(new Phaser.Game({
    ...stage.config,
    physics: {
      default: 'matter',
      matter: { gravity: { x: 0, y: 1 }, setBounds: { x: 0, y: -400, width: 800, height: 1000 }, debug: { renderFill: true, fillColor: 0x1e3a8a, lineColor: 0x6fd3ff, showInternalEdges: true } },
    },
    scene: Demo,
  }));
  stage.say("matter.add.fromVertices(x, y, '0 0 30 0 30 70 …'): concave outlines are decomposed");
  return stage.dispose;
};

export default mount;
