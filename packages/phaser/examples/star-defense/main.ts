// Star Defense: pooled bullets and raiders in Arcade physics groups, explosions and screen shake
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

type Body = Phaser.Physics.Arcade.Image;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    hint: 'The ship flies itself. Click the game, then use left/right and space to take over.',
  });

  class Defense extends Phaser.Scene {
    ship!: Phaser.Types.Physics.Arcade.ImageWithDynamicBody;
    bullets!: Phaser.Physics.Arcade.Group;
    raiders!: Phaser.Physics.Arcade.Group;
    keys!: Phaser.Types.Input.Keyboard.CursorKeys;
    stars!: Phaser.GameObjects.TileSprite;
    lastShot = 0;
    score = 0;
    hud!: Phaser.GameObjects.Text;

    create() {
      const g = this.add.graphics();
      g.fillStyle(0x7fe3ff).fillTriangle(20, 0, 40, 36, 0, 36).fillStyle(0xffffff).fillRect(17, 12, 6, 10);
      g.generateTexture('ship', 40, 36);
      g.clear().fillStyle(0xfff27a).fillRect(0, 0, 4, 16);
      g.generateTexture('bolt', 4, 16);
      g.clear().fillStyle(0xff5a7a).fillEllipse(20, 14, 40, 22).fillStyle(0x3b0a18).fillCircle(13, 13, 4).fillCircle(27, 13, 4);
      g.generateTexture('raider', 40, 28);
      g.clear().fillStyle(0xffffff).fillCircle(4, 4, 4);
      g.generateTexture('dot', 8, 8);
      g.clear();
      for (let i = 0; i < 90; i++) g.fillStyle(0xffffff, Math.random() * 0.7 + 0.2).fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
      g.generateTexture('stars', 256, 256);
      g.destroy();

      this.stars = this.add.tileSprite(400, 300, 800, 600, 'stars');
      this.ship = this.physics.add.image(400, 550, 'ship').setCollideWorldBounds(true);

      // Pools: get() revives an inactive member or makes a new one, up to maxSize.
      this.bullets = this.physics.add.group({ defaultKey: 'bolt', maxSize: 24, allowGravity: false });
      this.raiders = this.physics.add.group({ defaultKey: 'raider', maxSize: 30, allowGravity: false });

      const boom = this.add.particles(0, 0, 'dot', {
        emitting: false,
        speed: { min: 60, max: 260 },
        lifespan: 600,
        scale: { start: 1.2, end: 0 },
        color: [0xffffff, 0xffd166, 0xff5a7a, 0x5a1020],
        blendMode: 'ADD',
      });

      this.physics.add.overlap(this.bullets, this.raiders, (bolt, raider) => {
        const r = raider as Body;
        boom.explode(24, r.x, r.y);
        this.cameras.main.shake(90, 0.006);
        (bolt as Body).disableBody(true, true);
        r.disableBody(true, true);
        this.hud.setText(`score ${(this.score += 10)}`);
      });
      this.physics.add.overlap(this.ship, this.raiders, (_ship, raider) => {
        const r = raider as Body;
        boom.explode(40, this.ship.x, this.ship.y);
        this.cameras.main.flash(250, 255, 90, 120);
        r.disableBody(true, true);
        this.hud.setText(`score ${(this.score = 0)}`);
      });

      // A raider drops in every 450 ms, drifting sideways as it falls.
      this.time.addEvent({
        delay: 450,
        loop: true,
        callback: () => {
          const r = this.raiders.get(Phaser.Math.Between(40, 760), -30) as Body | null;
          if (!r) return;
          r.enableBody(true, r.x, r.y, true, true);
          r.setVelocity(Phaser.Math.Between(-60, 60), Phaser.Math.Between(90, 160));
        },
      });

      this.hud = this.add.text(16, 12, 'score 0', { fontFamily: 'monospace', fontSize: '22px', color: '#7fe3ff' });
      this.keys = this.input.keyboard!.createCursorKeys();
    }

    fire(time: number) {
      if (time < this.lastShot + 160) return;
      const b = this.bullets.get(this.ship.x, this.ship.y - 24) as Body | null;
      if (!b) return;
      b.enableBody(true, b.x, b.y, true, true);
      b.setVelocityY(-620);
      this.lastShot = time;
    }

    override update(time: number) {
      this.stars.tilePositionY -= 1.5;
      const k = this.keys;
      if (k.left.isDown || k.right.isDown || k.space.isDown) {
        this.ship.setVelocityX(k.left.isDown ? -380 : k.right.isDown ? 380 : 0);
        if (k.space.isDown) this.fire(time);
      } else {
        // Autopilot: slide under the lowest raider and keep firing.
        const target = (this.raiders.getMatching('active', true) as Body[]).sort((a, b) => b.y - a.y)[0];
        const dx = target ? target.x - this.ship.x : 400 - this.ship.x;
        this.ship.setVelocityX(Phaser.Math.Clamp(dx * 5, -380, 380));
        if (target && Math.abs(dx) < 40) this.fire(time);
      }
      // Recycle anything that left the screen.
      for (const b of this.bullets.getMatching('active', true) as Body[]) if (b.y < -20) b.disableBody(true, true);
      for (const r of this.raiders.getMatching('active', true) as Body[]) if (r.y > 640) r.disableBody(true, true);
    }
  }

  stage.own(
    new Phaser.Game({
      ...stage.config,
      backgroundColor: '#05060f',
      physics: { default: 'arcade', arcade: { gravity: { x: 0, y: 0 } } },
      scene: Defense,
    }),
  );
  stage.say('physics.add.group pools with get()/disableBody, overlap between groups, shake and flash');
  return stage.dispose;
};

export default mount;
