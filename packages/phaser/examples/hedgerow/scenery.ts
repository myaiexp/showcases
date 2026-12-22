// Hedgerow's garden scenery: grass, the dirt path, the hedge with its gap, the vegetable patch, blooms and butterflies
import * as Phaser from 'phaser';
import { GARDEN, PLOTS, type Pt } from './garden.ts';
import { seeded } from '@/random.ts';

export interface Scenery {
  patch: Phaser.GameObjects.Image;
}

function drawPath(scene: Phaser.Scene, path: Phaser.Curves.Path, pts: Pt[]): void {
  const g = scene.add.graphics().setDepth(1);
  for (const [w, col, a] of [[50, 0x8a6338, 1], [43, 0xc09a64, 1], [27, 0xd3b383, 0.5]] as const) {
    g.lineStyle(w, col, a);
    path.draw(g, 700);
  }
  const r = seeded(5);
  for (let i = 4; i < pts.length - 2; i += 3) {
    const p = pts[i]!;
    g.fillStyle(r() > 0.5 ? 0xa88150 : 0xe0c797, 0.8).fillCircle(p.x + (r() - 0.5) * 30, p.y + (r() - 0.5) * 30, 1.5 + r() * 2);
  }
}

function hedges(scene: Phaser.Scene): void {
  for (let y = -520; y < 1000; y += 50) {
    if (Math.abs(y - 80) < 52) continue;
    scene.add.image(-34, y, 'hr-hedge').setScale(0.5).setDepth(5).setAngle(((y / 50) % 4) * 90);
  }
  for (let x = -460; x < GARDEN.width + 460; x += 50) scene.add.image(x, -34, 'hr-hedge').setScale(0.5).setDepth(5).setAngle((x % 4) * 90);
}

function blooms(scene: Phaser.Scene, pts: Pt[]): void {
  const r = seeded(3);
  const tints = [0xffffff, 0xffb3d1, 0xfff29a, 0xc9b8ff, 0xff9a7a];
  const keep = pts.filter((_, i) => i % 3 === 0);
  for (let n = 0; n < 260; n++) {
    const x = -240 + r() * 1300;
    const y = -20 + r() * 1700;
    if (keep.some((p) => (p.x - x) ** 2 + (p.y - y) ** 2 < 36 * 36)) continue;
    if (PLOTS.some((p) => (p.x - x) ** 2 + (p.y - y) ** 2 < 56 * 56)) continue;
    if (x > 620 && x < 780 && y > 370 && y < 510) continue;
    scene.add.image(x, y, 'hr-bloom').setScale((0.28 + r() * 0.3)).setTint(tints[n % tints.length]!).setDepth(1.5).setAngle(r() * 360);
  }
}

/** Slow butterflies on small looped paths: PathFollowers that give the garden life between waves. */
function butterflies(scene: Phaser.Scene): void {
  const loops: [number, number, number, number, number][] = [[180, 210, 60, 36, 11000], [560, 330, 70, 44, 14000], [380, 60, 50, 24, 9000]];
  loops.forEach(([x, y, rx, ry, ms], i) => {
    const path = scene.add.path(x + rx, y);
    path.add(new Phaser.Curves.Ellipse(x, y, rx, ry, 0, 360, false, 0));
    const f = scene.add.follower(path, x + rx, y, 'hr-moth').setScale(0.8).setDepth(40);
    f.pathRotationOffset = 90;
    f.startFollow({ duration: ms, repeat: -1, rotateToPath: true, startAt: i * 0.3 });
    scene.tweens.add({ targets: f, scaleY: 0.35, duration: 130, yoyo: true, repeat: -1 });
  });
}

export function buildScenery(scene: Phaser.Scene, path: Phaser.Curves.Path, pts: Pt[]): Scenery {
  scene.add.tileSprite(-1400, -1000, 4400, 3000, 'hr-grass').setOrigin(0).setTileScale(0.5).setDepth(0);
  drawPath(scene, path, pts);
  hedges(scene);
  blooms(scene, pts);
  const patch = scene.add.image(712, 446, 'hr-patch').setScale(0.5).setDepth(4);
  butterflies(scene);
  return { patch };
}
